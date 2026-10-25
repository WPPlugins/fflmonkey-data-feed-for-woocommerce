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

/**
 * A support case for a failure only this store witnessed, one per kind per hour.
 */
final class FailureReport {

    private const THROTTLE_PREFIX = 'fflmonkey_case_';

    private const SUMMARY_LENGTH = 200;

    // Short, so a report never holds up the page that met the failure.
    private const TIMEOUT_SECONDS = 3;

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
     * Reports over the onboarding endpoints.
     *
     * @param Settings $settings Where the licence key is read from.
     * @param BackendPost $backendPost How the case is posted.
     */
    public function __construct(Settings $settings, BackendPost $backendPost) {

        $this->settings    = $settings;
        $this->backendPost = $backendPost;
    }

    /**
     * Sends the case, or answers the code of the one sent this hour.
     *
     * @param string $kind What failed, as a stable code.
     * @param string $summary One line saying how; cut to 200 characters.
     * @param array<string, mixed> $context Facts worth attaching, if any.
     *
     * @return string|null The support code the merchant can quote, or null when there is none.
     */
    public function send(string $kind, string $summary, array $context = []): ?string {

        $throttleKey = self::THROTTLE_PREFIX . $kind;

        if (get_transient($throttleKey) !== false) {
            return self::cachedCode($throttleKey);
        }

        $response = $this->backendPost->post('/plugin/support-case', $this->payload($kind, $summary, $context), self::TIMEOUT_SECONDS);

        $supportCode = $response['ok'] && isset($response['body']['support_code'])
            && is_string($response['body']['support_code'])
                ? $response['body']['support_code']
                : null;

        // Throttled either way: an unreachable backend is the usual reason to report.
        set_transient($throttleKey, $supportCode ?? '', HOUR_IN_SECONDS);

        return $supportCode;
    }

    /**
     * The code kept from this hour's report.
     *
     * @param string $throttleKey The transient the code was kept under.
     *
     * @return string|null The code, or null when that report got none.
     */
    private static function cachedCode(string $throttleKey): ?string {

        $cached = get_transient($throttleKey);

        return is_string($cached) && $cached !== '' ? $cached : null;
    }

    /**
     * The case as the backend takes it, without the facts this store lacks.
     *
     * @param string $kind What failed, as a stable code.
     * @param string $summary One line saying how.
     * @param array<string, mixed> $context Facts worth attaching, if any.
     *
     * @return array<string, mixed> The JSON body.
     */
    private function payload(string $kind, string $summary, array $context): array {

        return array_filter([
            'kind'             => $kind,
            'domain'           => admin_url(),
            'summary'          => mb_substr($summary, 0, self::SUMMARY_LENGTH),
            'license_key'      => $this->settings->licenseKey() ?: null,
            'plugin_version'   => defined('Fflmonkey\\Feed\\VERSION') ? (string) \Fflmonkey\Feed\VERSION : null,
            'platform_version' => function_exists('get_bloginfo') ? (string) get_bloginfo('version') : null,
            'context'          => $context === [] ? null : $context,
        ], static function ($value): bool {

            return $value !== null;
        });
    }
}
