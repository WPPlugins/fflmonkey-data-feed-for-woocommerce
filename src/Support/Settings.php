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

namespace Fflmonkey\Feed\Support;

/**
 * The plugin's configuration: a `FFLMONKEY_*` constant in wp-config.php wins over its `fflmonkey_feed_*` option.
 */
final class Settings {

    public const OPTION_SECRET          = 'fflmonkey_feed_webhook_secret';
    public const OPTION_SECRET_PREVIOUS = 'fflmonkey_feed_webhook_secret_previous';
    public const OPTION_BACKEND_URL     = 'fflmonkey_feed_backend_url';
    public const OPTION_LICENSE_ID      = 'fflmonkey_feed_license_id';
    public const OPTION_API_TOKEN       = 'fflmonkey_feed_api_token';
    public const OPTION_SKIPPED_STALE   = 'fflmonkey_feed_skipped_stale_count';
    public const OPTION_FAST_LANE       = 'fflmonkey_feed_fast_lane';
    public const OPTION_SHARE_HEALTH    = 'fflmonkey_feed_share_health';

    /** The licence key: the durable credential the handshake leaves behind, from which the rest is re-obtainable. */
    public const OPTION_LICENSE_KEY = 'fflmonkey_feed_license_key';

    /** Random per-install value, sent when opening a handshake and required to claim it. Never leaves the server. */
    public const OPTION_INSTALL_NONCE = 'fflmonkey_feed_install_nonce';

    /** What the backend last said about the licence (name, domain, status, product, when), for the status panel. */
    public const OPTION_LICENSE_META = 'fflmonkey_feed_license_meta';

    /**
     * The secrets an incoming signature may be verified against, current first; both during a rotation.
     *
     * @return list<string> The non-empty secrets.
     */
    public function webhookSecrets(): array {

        $secrets = [];

        foreach (
            [
                ['FFLMONKEY_WEBHOOK_SECRET', self::OPTION_SECRET],
                ['FFLMONKEY_WEBHOOK_SECRET_PREVIOUS', self::OPTION_SECRET_PREVIOUS],
            ] as [$constant, $option]
        ) {
            $value = $this->stringSetting($constant, $option);

            if ($value !== '') {
                $secrets[] = $value;
            }
        }

        return $secrets;
    }

    /**
     * Whether the store can verify a delivery.
     *
     * @return bool
     */
    public function isConfigured(): bool {

        return $this->webhookSecrets() !== [];
    }

    /**
     * The v1 API base, ending in `/api/v1` with no trailing slash. Accepts the API base or a bare origin.
     *
     * @return string The base, or an empty string when none is set.
     */
    public function apiBase(): string {

        $base = $this->stringSetting('FFLMONKEY_API_BASE', self::OPTION_BACKEND_URL);

        if ($base === '') {
            $base = $this->stringSetting('FFLMONKEY_BACKEND_URL', self::OPTION_BACKEND_URL);
        }

        $base = rtrim($base, '/');

        if ($base === '') {
            return '';
        }

        return str_ends_with($base, '/api/v1') ? $base : $base . '/api/v1';
    }

    /**
     * The licence id.
     *
     * @return string The id, or an empty string.
     */
    public function licenseId(): string {

        return $this->stringSetting('FFLMONKEY_LICENSE_ID', self::OPTION_LICENSE_ID);
    }

    /**
     * The licence key, upper-cased: the backend compares it case-insensitively.
     *
     * @return string The key, or an empty string.
     */
    public function licenseKey(): string {

        return strtoupper($this->stringSetting('FFLMONKEY_LICENSE_KEY', self::OPTION_LICENSE_KEY));
    }

    /**
     * Whether the store has been connected. The licence key alone decides; the token and the secret are re-obtainable.
     *
     * @return bool
     */
    public function isConnected(): bool {

        return $this->licenseKey() !== '';
    }

    /**
     * Whether the licence key comes from wp-config.php, where the plugin cannot clear it.
     *
     * @return bool
     */
    public function licenseKeyIsPinned(): bool {

        return defined('FFLMONKEY_LICENSE_KEY') && is_string(constant('FFLMONKEY_LICENSE_KEY'))
            && trim((string) constant('FFLMONKEY_LICENSE_KEY')) !== '';
    }

    /**
     * The last-known licence facts.
     *
     * @return array<string,mixed> The facts, or an empty array.
     */
    public function licenseMeta(): array {

        $meta = get_option(self::OPTION_LICENSE_META, []);

        return is_array($meta) ? $meta : [];
    }

    /**
     * The bearer token for `/api/v1/*` calls.
     *
     * @return string The token, or an empty string.
     */
    public function apiToken(): string {

        return $this->stringSetting('FFLMONKEY_API_TOKEN', self::OPTION_API_TOKEN);
    }

    /**
     * Whether the base, the licence id and the token are all set.
     *
     * @return bool
     */
    public function canCallBackend(): bool {

        return $this->apiBase() !== '' && $this->licenseId() !== '' && $this->apiToken() !== '';
    }

    /**
     * How many seconds a delivery's timestamp may differ from local time. `FFLMONKEY_SKEW_TOLERANCE` as a positive int overrides the default.
     *
     * @return int The tolerance in seconds.
     */
    public function skewTolerance(): int {

        if (defined('FFLMONKEY_SKEW_TOLERANCE')) {
            $value = constant('FFLMONKEY_SKEW_TOLERANCE');

            if (is_int($value) && $value > 0) {
                return $value;
            }
        }

        return Signature::DEFAULT_SKEW_TOLERANCE;
    }

    /**
     * Whether the fast lane is on. On unless `FFLMONKEY_FAST_LANE` or the option turns it off.
     *
     * @return bool
     */
    public function fastLaneEnabled(): bool {

        if (defined('FFLMONKEY_FAST_LANE')) {
            return (bool) constant('FFLMONKEY_FAST_LANE');
        }

        $option = get_option(self::OPTION_FAST_LANE, null);

        if ($option === null || $option === '') {
            return true;
        }

        return !in_array(strtolower((string) $option), ['no', 'off', '0', 'false'], true);
    }

    /**
     * Whether the website's health is shared with FFL Monkey. On unless `FFLMONKEY_FEED_SHARE_HEALTH` or the option turns it off; no option means on.
     *
     * @return bool
     */
    public function sharesHealth(): bool {

        if (defined('FFLMONKEY_FEED_SHARE_HEALTH')) {
            return self::isSwitchedOn(constant('FFLMONKEY_FEED_SHARE_HEALTH'));
        }

        $option = get_option(self::OPTION_SHARE_HEALTH, null);

        return $option === null || self::isSwitchedOn($option);
    }

    /**
     * Whether `FFLMONKEY_FEED_SHARE_HEALTH` sets the website health switch, so the option is not read and cannot change it.
     *
     * @return bool
     */
    public function healthSharingIsPinned(): bool {

        return defined('FFLMONKEY_FEED_SHARE_HEALTH');
    }

    /**
     * Whether a switch's value means on: `false`, `0`, `no`, `off` and an empty value mean off.
     *
     * @param mixed $value The constant's or the option's value.
     *
     * @return bool
     */
    private static function isSwitchedOn($value): bool {

        if (is_bool($value)) {
            return $value;
        }

        if (!is_scalar($value)) {
            return false;
        }

        return !in_array(strtolower(trim((string) $value)), ['', '0', 'no', 'off', 'false'], true);
    }

    /**
     * A string setting: the constant when it is a string, else the option.
     *
     * @param string $constant The `FFLMONKEY_*` constant.
     * @param string $option The `fflmonkey_feed_*` option.
     *
     * @return string The trimmed value, or an empty string.
     */
    private function stringSetting(string $constant, string $option): string {

        if (defined($constant)) {
            $value = constant($constant);

            if (is_string($value)) {
                return trim($value);
            }
        }

        $value = get_option($option, '');

        return is_string($value) ? trim($value) : '';
    }
}
