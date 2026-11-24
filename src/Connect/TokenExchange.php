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
use Fflmonkey\Feed\Addons\AddonHooks;
use Fflmonkey\Feed\Support\PluginLog;

use const Fflmonkey\Feed\VERSION;

/**
 * The `/plugin/token` call: the screens' credential for a connected store, or why not.
 */
final class TokenExchange {

    private const REFUSALS = ['invalid_license', 'domain_mismatch', 'product_unservable', 'license_suspended'];

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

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
     * @var TokenLicenseState
     */
    private $licenseState;

    /**
     * Exchanges this store's licence key for a portal token.
     *
     * @param Settings $settings Where the licence key is read from.
     * @param BackendPost $backendPost How the backend is asked.
     * @param StoredCredentials $credentials What a refusal clears or notes.
     * @param FailureReport $failureReport Who is told when the backend could not be reached.
     * @param TokenLicenseState|null $licenseState Where a stopped or active licence is recorded, or the stored state.
     */
    public function __construct(
        Settings $settings,
        BackendPost $backendPost,
        StoredCredentials $credentials,
        FailureReport $failureReport,
        ?TokenLicenseState $licenseState = null
    ) {

        $this->settings      = $settings;
        $this->backendPost   = $backendPost;
        $this->credentials   = $credentials;
        $this->failureReport = $failureReport;
        $this->licenseState  = $licenseState ?? new TokenLicenseState();
    }

    /**
     * Asks the backend, and answers one of `not_connected`, `connected`, `blocked` or `unreachable`.
     *
     * @return array{outcome: string, url?: string, error?: string, line?: string, reference?: string, license?: array<string, mixed>, reason?: string, portal_token?: array{token: string, expires_at: int}, support_code?: string, latest_version?: string} The outcome and what goes with it; `reference` is what a failure was logged under.
     */
    public function answer(): array {

        $licenseKey = $this->settings->licenseKey();

        if ($licenseKey === '') {
            return ['outcome' => 'not_connected'];
        }

        $response = $this->backendPost->post('/plugin/token', TokenBody::build($licenseKey, admin_url(), VERSION, AddonHooks::versions()));

        if ($response['ok']) {
            return $this->connected($response['body']);
        }

        $body   = is_array($response['body'] ?? null) ? $response['body'] : [];
        $reason = isset($body['error']) && is_string($body['error']) ? $body['error'] : '';

        // Only this refusal clears the key; an outage or any other refusal keeps it.
        if ($response['status'] === 404 && $reason === 'invalid_license') {
            $this->credentials->forgetLicense();
        }

        if (in_array($reason, self::REFUSALS, true)) {
            return $this->blocked($reason, $body, (string) $response['reference']);
        }

        return $this->unreachable($response);
    }

    /**
     * A 2xx answer: connected when it carries a portal URL or a portal token; an active licence clears a recorded stop.
     *
     * @param array<string, mixed> $body The decoded answer.
     *
     * @return array<string, mixed> `connected` with `url`, `license`, `portal_token` and `latest_version` as present, or `unreachable` when neither credential came.
     */
    private function connected(array $body): array {

        $url = isset($body['portal_url']) && is_string($body['portal_url']) && $body['portal_url'] !== ''
            ? $body['portal_url']
            : null;
        $token = self::portalToken($body);

        // One of the two proves a backend answered, rather than a proxy's 200.
        if ($url === null && $token === null) {
            $error = __('The server did not return a sign-in token for the screens.', 'fflmonkey-data-feed-for-woocommerce');

            return ['outcome' => 'unreachable', 'error' => $error, 'reference' => PluginLog::write('error', 'Portal token: ' . $error)];
        }

        $license = is_array($body['license'] ?? null) ? $body['license'] : null;

        if ($license !== null) {
            $this->credentials->rememberLicense($license);
            $this->licenseState->granted($license);
        }

        return self::withoutNulls([
            'outcome'        => 'connected',
            'url'            => $url,
            'license'        => $license ?? [],
            'portal_token'   => $token,
            'latest_version' => isset($body['latest_plugin_version']) && is_string($body['latest_plugin_version'])
                ? $body['latest_plugin_version']
                : null,
        ]);
    }

    /**
     * A refusal: noted in the licence facts so the local controls can say so offline, and a stopped licence recorded.
     *
     * @param string $reason The backend's `error` code, one of the refusals.
     * @param array<string, mixed> $body The decoded refusal.
     * @param string $reference The reference the refusal was logged under.
     *
     * @return array<string, mixed> `blocked` with `reason`, `error`, the licence page's `line`, `reference`, and the `support_code` the backend minted and the `bound_domain` it named, when it did.
     */
    private function blocked(string $reason, array $body, string $reference): array {

        $status = $reason === 'license_suspended' ? (string) ($body['status'] ?? 'suspended') : $reason;
        $this->credentials->rememberLicense(['status' => $status]);
        $this->licenseState->refused($reason, $body);

        return self::withoutNulls([
            'outcome'      => 'blocked',
            'reason'       => $reason,
            'error'        => BlockMessage::describe($reason, $body),
            'line'         => BlockMessage::cardLine($reason, $body),
            'reference'    => $reference,
            'support_code' => isset($body['support_code']) && is_string($body['support_code'])
                ? $body['support_code']
                : null,
            'bound_domain' => isset($body['bound_domain']) && is_string($body['bound_domain']) && $body['bound_domain'] !== ''
                ? $body['bound_domain']
                : null,
        ]);
    }

    /**
     * No usable answer: reported, since nobody on the backend's side saw it.
     *
     * @param array<string, mixed> $response What {@see BackendPost::post()} answered.
     *
     * @return array<string, mixed> `unreachable` with `error`, its `reference` and the `support_code` the report earned, when it did.
     */
    private function unreachable(array $response): array {

        $supportCode = $this->failureReport->send('connection_failed', $response['error'], [
            'step'        => 'portal_token',
            'endpoint'    => '/plugin/token',
            'http_status' => (int) $response['status'],
        ]);

        return self::withoutNulls([
            'outcome'      => 'unreachable',
            'error'        => $response['error'],
            'reference'    => $response['reference'],
            'support_code' => $supportCode,
        ]);
    }

    /**
     * The `portal_token` of an answer, when it is well formed.
     *
     * @param array<string, mixed> $body The decoded answer.
     *
     * @return array{token: string, expires_at: int}|null The token and when it expires, or null.
     */
    private static function portalToken(array $body): ?array {

        $token = $body['portal_token'] ?? null;

        if (!is_array($token) || !is_string($token['token'] ?? null) || $token['token'] === '' || !is_int($token['expires_at'] ?? null)) {
            return null;
        }

        return ['token' => $token['token'], 'expires_at' => $token['expires_at']];
    }

    /**
     * The answer with its absent keys left out.
     *
     * @param array<string, mixed> $answer The answer with nulls for what is absent.
     *
     * @return array<string, mixed> The same, without the nulls.
     */
    private static function withoutNulls(array $answer): array {

        return array_filter($answer, static function ($value): bool {

            return $value !== null;
        });
    }
}
