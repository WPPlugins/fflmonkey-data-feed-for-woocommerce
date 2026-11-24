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
use Fflmonkey\Feed\Health\HealthReport;
use Fflmonkey\Feed\Http\Health\HealthCallCheck;

/**
 * `POST /wp-json/fflmonkey/v1/health`: FFL Monkey asks, signed, how this website's scheduler, queue and log stand.
 */
final class HealthController {

    public const NAMESPACE = 'fflmonkey/v1';
    public const ROUTE     = '/health';

    /** The last full report, kept for a minute. */
    public const CACHE_TRANSIENT = 'fflmonkey_feed_health_report';
    public const CACHE_SECONDS   = 60;

    private const SUBJECT = 'Website health call';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var HealthReport
     */
    private $report;

    /**
     * Takes the settings and the report.
     *
     * @param Settings $settings The secrets, the skew tolerance, the licence id and the switch.
     * @param HealthReport|null $report The report, or the website's own.
     */
    public function __construct(Settings $settings, ?HealthReport $report = null) {

        $this->settings = $settings;
        $this->report   = $report ?? new HealthReport();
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
     * Answers one call with the report: the one kept from the last minute, else a new one.
     *
     * @param WP_REST_Request $request The call.
     *
     * @return WP_REST_Response|WP_Error The report, or the refusal.
     */
    public function handle(WP_REST_Request $request) {

        $refusal = HealthCallCheck::refusal(
            $request->get_header('x_ffl_timestamp'),
            $request->get_header('x_ffl_signature'),
            $request->get_body(),
            $this->settings->webhookSecrets(),
            time(),
            $this->settings->skewTolerance(),
            $this->settings->licenseId(),
            $this->settings->sharesHealth()
        );

        if ($refusal !== null) {
            RefusalLog::record(self::SUBJECT, $refusal['status'], $refusal['code'], $refusal['message']);

            return new WP_Error($refusal['code'], $refusal['message'], ['status' => $refusal['status']]);
        }

        try {
            $report = $this->report();
        } catch (Throwable $exception) {
            $reference = PluginLog::write('error', 'Website health call failed: ' . $exception->getMessage());

            return new WP_Error('ffl_health_failed', 'The website could not gather its health. Call again.', ['status' => 500, 'reference' => $reference]);
        }

        $response = new WP_REST_Response($report, 200);

        $response->header('Cache-Control', 'no-store');

        return $response;
    }

    /**
     * The report kept from the last minute, else a new one, kept.
     *
     * @return array<string,mixed> The report.
     */
    private function report(): array {

        $kept = get_transient(self::CACHE_TRANSIENT);

        if (is_array($kept)) {
            return $kept;
        }

        $report = $this->report->build(time());

        set_transient(self::CACHE_TRANSIENT, $report, self::CACHE_SECONDS);

        return $report;
    }
}
