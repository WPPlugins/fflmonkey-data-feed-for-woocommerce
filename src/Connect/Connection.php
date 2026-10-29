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

namespace Fflmonkey\Feed\Connect;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\LicenseState;

/**
 * The plugin's half of the onboarding handshake, server to server: open it, claim the code, get the screens' token.
 */
final class Connection {

    /** Under the backend's hour, so a token whose expiry it did not state is dropped before it is dead. */
    private const FALLBACK_SESSION_SECONDS = 3000;

    /**
     * @readonly
     *
     * @var BackendOrigin
     */
    private $backendOrigin;

    /**
     * @readonly
     *
     * @var BackendPost
     */
    private $backendPost;

    /**
     * @readonly
     *
     * @var StoredCredentials
     */
    private $credentials;

    /**
     * @readonly
     *
     * @var FailureReport
     */
    private $failureReport;

    /**
     * @readonly
     *
     * @var TokenExchange
     */
    private $tokenExchange;

    /**
     * @readonly
     *
     * @var DeactivationNotice
     */
    private $disconnectNotice;

    /**
     * Wires the handshake's pieces over one store's settings.
     *
     * @param Settings $settings The store's configuration.
     */
    public function __construct(Settings $settings) {

        $this->backendOrigin = new BackendOrigin($settings);
        $this->backendPost   = new BackendPost($this->backendOrigin);
        $this->credentials   = new StoredCredentials($settings);
        $this->failureReport = new FailureReport($settings, $this->backendPost);
        $this->tokenExchange = new TokenExchange($settings, $this->backendPost, $this->credentials, $this->failureReport);

        $this->disconnectNotice = new DeactivationNotice($settings);
    }

    /**
     * Opens a connect session for a store with no licence, and answers its token.
     *
     * @return array{ok: bool, token?: string, expires_at?: int, error?: string, reference?: string} The token and when it expires, or why not and the reference it was logged under.
     */
    public function openHandshake(): array {

        $response = $this->backendPost->post('/plugin/connect', [
            // `admin_url()`, not `site_url()`: the store's identity on every setup call.
            'site_url'      => admin_url(),
            'inbox_url'     => rest_url('fflmonkey/v1/inbox'),
            'install_nonce' => $this->credentials->installNonce(),
            'platform'      => 'woocommerce',
            'website_name'  => (string) get_bloginfo('name'),
        ]);

        if (!$response['ok']) {
            return ['ok' => false, 'error' => $response['error'], 'reference' => $response['reference']];
        }

        $token     = $response['body']['connect_token'] ?? null;
        $expiresAt = $response['body']['expires_at'] ?? null;

        if (!is_string($token) || $token === '') {
            return self::failure(__('The server did not return a setup session.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        return [
            'ok'         => true,
            'token'      => $token,
            'expires_at' => is_int($expiresAt) ? $expiresAt : time() + self::FALLBACK_SESSION_SECONDS,
        ];
    }

    /**
     * Exchanges an activation code for this store's credentials and writes them; the licence it claims is entitled, so a recorded licence state is cleared.
     *
     * @param string $code The single-use activation code the setup API issued.
     *
     * @return array{ok: bool, error?: string, reference?: string, license?: array<string, mixed>} The licence as claimed, or why nothing was saved and the reference it was logged under.
     */
    public function claim(string $code): array {

        $code = trim($code);

        if ($code === '') {
            return self::failure(__('No activation code was provided.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        $response = $this->backendPost->post('/plugin/claim', [
            'code'          => $code,
            'install_nonce' => $this->credentials->installNonce(),
            'domain'        => admin_url(),
        ]);

        if (!$response['ok']) {
            return ['ok' => false, 'error' => $response['error'], 'reference' => $response['reference']];
        }

        $claimed = ClaimedCredentials::fromBody($response['body']);

        if ($claimed === null) {
            return self::failure(__('The server response was incomplete. Nothing was saved.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        $this->credentials->save($claimed, $this->backendOrigin->value());

        (new LicenseState())->clear();

        return ['ok' => true, 'license' => $claimed->license()];
    }

    /**
     * The screens' credential for a connected store, or why not; doubles as the licence check on every admin page load.
     *
     * @return array{outcome: string, url?: string, error?: string, line?: string, reference?: string, license?: array<string, mixed>, reason?: string, portal_token?: array{token: string, expires_at: int}, support_code?: string, latest_version?: string} `not_connected`, `connected`, `blocked` or `unreachable`, with what goes with it.
     */
    public function portal(): array {

        return $this->tokenExchange->answer();
    }

    /**
     * Tells the backend about a failure only this store witnessed, and answers a code the merchant can quote.
     *
     * @param string $kind What failed, as a stable code.
     * @param string $summary One line saying how.
     * @param array<string, mixed> $context Facts worth attaching, if any.
     *
     * @return string|null The support code, or null when none could be had.
     */
    public function reportFailure(string $kind, string $summary, array $context = []): ?string {

        return $this->failureReport->send($kind, $summary, $context);
    }

    /**
     * Tells FFL Monkey to hold the store's updates, then forgets its credentials and signs the merchant out of setup; the catalogue is left alone.
     *
     * @return void
     */
    public function disconnect(): void {

        $this->disconnectNotice->sendDisconnection();

        $this->credentials->forgetAll();
    }

    /**
     * This install's nonce, minted once and kept until a disconnect.
     *
     * @return string At least 32 characters.
     */
    public function installNonce(): string {

        return $this->credentials->installNonce();
    }

    /**
     * The backend's origin with no trailing slash.
     *
     * @return string The configured origin, else the pinned one, else the shipped default.
     */
    public function backendOrigin(): string {

        return $this->backendOrigin->value();
    }

    /**
     * POST JSON to an onboarding endpoint, for callers that describe failures the same way.
     *
     * @param string $path The endpoint under `/api/v1`, with its leading slash.
     * @param array<string, mixed> $payload The JSON body.
     * @param int $timeout Seconds to wait.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} What {@see BackendPost::post()} answers.
     */
    public function post(string $path, array $payload, int $timeout = BackendPost::TIMEOUT_SECONDS): array {

        return $this->backendPost->post($path, $payload, $timeout);
    }

    /**
     * A failure this store found itself, logged under a new reference.
     *
     * @param string $error The sentence for the merchant.
     *
     * @return array{ok: bool, error: string, reference: string} Not ok, with the sentence and its reference.
     */
    private static function failure(string $error): array {

        return ['ok' => false, 'error' => $error, 'reference' => PluginLog::write('error', 'Connect failed: ' . $error)];
    }
}
