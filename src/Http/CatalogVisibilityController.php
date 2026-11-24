<?php

/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
 *
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation; either version 2 of the License, or (at your option)
 * any later version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 *
 * @package   Fflmonkey\Feed
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

declare(strict_types=1);

namespace Fflmonkey\Feed\Http;

use WP_Error;
use Throwable;
use WP_REST_Request;
use WP_REST_Response;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\RefusalLog;
use Fflmonkey\Feed\Support\LicenseState;
use Fflmonkey\Feed\Http\Visibility\LastCall;
use Fflmonkey\Feed\Http\Visibility\CallCheck;
use Fflmonkey\Feed\Http\Visibility\VisibilityCall;
use Fflmonkey\Feed\Http\Visibility\VisibilityAnswer;
use Fflmonkey\Feed\Catalog\Visibility\VisibilityRunner;

/**
 * `POST /wp-json/fflmonkey/v1/catalog-visibility`: FFL Monkey asks, signed, for the catalog to be hidden or restored, and
 * the request works on it for a few seconds and says whether to call again.
 */
final class CatalogVisibilityController {

    public const NAMESPACE = 'fflmonkey/v1';
    public const ROUTE     = '/catalog-visibility';

    /** Seconds a call takes steps for; the backend waits 10. */
    public const CALL_SECONDS = 5.0;

    private const SUBJECT = 'Catalog visibility call';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var VisibilityRunner
     */
    private $runner;

    /**
     * @readonly
     *
     * @var LicenseState
     */
    private $licenseState;

    /**
     * @readonly
     *
     * @var LastCall
     */
    private $lastCall;

    /**
     * Takes the settings, the runner and where the licence and the last call are recorded.
     *
     * @param Settings $settings The secrets, the skew tolerance and the licence id.
     * @param VisibilityRunner $runner The hide and the restore.
     * @param LicenseState|null $licenseState The recorded licence state, or the stored one.
     * @param LastCall|null $lastCall The newest call applied, or the stored one.
     */
    public function __construct(Settings $settings, VisibilityRunner $runner, ?LicenseState $licenseState = null, ?LastCall $lastCall = null) {

        $this->settings     = $settings;
        $this->runner       = $runner;
        $this->licenseState = $licenseState ?? new LicenseState();
        $this->lastCall     = $lastCall ?? new LastCall();
    }

    /**
     * Registers the route. The signature is the authentication, so the permission callback lets every request in.
     *
     * @return void
     */
    public function registerRoutes(): void {

        register_rest_route(self::NAMESPACE, self::ROUTE, [
            'methods'             => 'POST',
            'callback'            => [$this, 'handle'],
            'permission_callback' => '__return_true',
        ]);
    }

    /**
     * Answers one call: checked, recorded as the licence's status, then worked on for a few seconds.
     *
     * @param WP_REST_Request $request The call.
     *
     * @return WP_REST_Response|WP_Error The progress, or the refusal.
     */
    public function handle(WP_REST_Request $request) {

        $rawBody   = $request->get_body();
        $timestamp = $request->get_header('x_ffl_timestamp');
        $refusal   = $this->signatureRefusal($timestamp, $request->get_header('x_ffl_signature'), $rawBody);

        if ($refusal !== null) {
            return $refusal;
        }

        $call = VisibilityCall::fromBody($rawBody);

        if ($call === null) {
            return self::refuse('ffl_bad_request', 'The body must be {action, license_id, license_status}: hide with suspended or canceled, restore with active.', 422);
        }

        if (!$call->isFor($this->settings->licenseId())) {
            return self::refuse('ffl_wrong_license', 'This website holds another licence.', 409);
        }

        if (LastCall::isOverridden((int) $timestamp, $call->licenseStatus, $this->lastCall->current())) {
            return self::refuse('ffl_stale_call', 'A newer call said otherwise.', 409);
        }

        $this->recordLicenceStatus($call);
        $this->lastCall->record((int) $timestamp, $call->licenseStatus);

        return $this->work($call);
    }

    /**
     * The refusal a call's signature earns, or null when it is timely and signed.
     *
     * @param string|null $timestamp The X-FFL-Timestamp header.
     * @param string|null $signature The X-FFL-Signature header.
     * @param string $rawBody The body exactly as received.
     *
     * @return WP_Error|null `ffl_not_configured` (503), `ffl_stale_timestamp` (401) or `ffl_bad_signature` (401); null when it passes.
     */
    private function signatureRefusal(?string $timestamp, ?string $signature, string $rawBody): ?WP_Error {

        $verdict = CallCheck::verdict($timestamp, $signature, $rawBody, $this->settings->webhookSecrets(), time(), $this->settings->skewTolerance());

        switch ($verdict) {
            case CallCheck::NOT_CONFIGURED:
                return self::refuse('ffl_not_configured', 'Plugin has no webhook secret configured.', 503);
            case CallCheck::STALE_TIMESTAMP:
                return self::refuse('ffl_stale_timestamp', 'Missing or out-of-window X-FFL-Timestamp.', 401);
            case CallCheck::BAD_SIGNATURE:
                return self::refuse('ffl_bad_signature', 'Signature verification failed.', 401);
            default:
                return null;
        }
    }

    /**
     * Records the status the call carries, as the check-in records one: a stop once, never a cancellation turned back into a suspension.
     *
     * @param VisibilityCall $call The call.
     *
     * @return void
     */
    private function recordLicenceStatus(VisibilityCall $call): void {

        if (!$call->isHide()) {
            $this->licenseState->clear();

            return;
        }

        if ($this->licenseState->isCanceled()) {
            return;
        }

        if ($call->licenseStatus === LicenseState::STATE_CANCELED) {
            $this->licenseState->record(LicenseState::STATE_CANCELED, 'license_canceled', 'catalog_visibility');

            return;
        }

        if (!$this->licenseState->isStopped()) {
            $this->licenseState->record(LicenseState::STATE_SUSPENDED, 'license_suspended', 'catalog_visibility');
        }
    }

    /**
     * Works on the call for a few seconds and says how far it got.
     *
     * @param VisibilityCall $call The call.
     *
     * @return WP_REST_Response|WP_Error The progress, or a 500 when the database refused.
     */
    private function work(VisibilityCall $call) {

        try {
            $run = $this->runner->run(self::CALL_SECONDS);
        } catch (Throwable $exception) {
            $reference = PluginLog::write('error', 'Catalog visibility call failed: ' . $exception->getMessage());

            return new WP_Error('ffl_visibility_failed', 'The website could not change its catalog. Call again.', ['status' => 500, 'reference' => $reference]);
        }

        $response = new WP_REST_Response(
            VisibilityAnswer::body($call, $run, $this->runner->state(), $this->runner->remaining($call->isHide())),
            200
        );

        $response->header('Cache-Control', 'no-store');

        return $response;
    }

    /**
     * A refusal WordPress answers with the given status, counted in the hourly roll-up of refusals.
     *
     * @param string $code The error code.
     * @param string $message What the backend reads.
     * @param int $status The HTTP status.
     *
     * @return WP_Error The refusal.
     */
    private static function refuse(string $code, string $message, int $status): WP_Error {

        RefusalLog::record(self::SUBJECT, $status, $code, $message);

        return new WP_Error($code, $message, ['status' => $status]);
    }
}
