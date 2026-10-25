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
 * The credentials, licence facts and install nonce this store keeps in options.
 */
final class StoredCredentials {

    private const LICENSE_META_KEYS = ['id', 'name', 'domain', 'product', 'platform', 'status'];

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Writes beside the settings that read the same options.
     *
     * @param Settings $settings Where the licence facts are read back from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * This install's nonce, minted on first read and kept until a disconnect.
     *
     * @return string At least 32 characters.
     */
    public function installNonce(): string {

        $nonce = get_option(Settings::OPTION_INSTALL_NONCE, '');

        if (is_string($nonce) && strlen($nonce) >= 32) {
            return $nonce;
        }

        $nonce = wp_generate_password(48, false, false);
        update_option(Settings::OPTION_INSTALL_NONCE, $nonce, false);

        return $nonce;
    }

    /**
     * Writes what a claim answered, the licence key last.
     *
     * @param ClaimedCredentials $claimed The claim's answer.
     * @param string $backendOrigin The origin the claim was made against.
     */
    public function save(ClaimedCredentials $claimed, string $backendOrigin): void {

        $this->keepOutgoingSecret($claimed->webhookSecret());

        update_option(Settings::OPTION_BACKEND_URL, $backendOrigin, false);
        update_option(Settings::OPTION_LICENSE_ID, $claimed->licenseId(), false);
        update_option(Settings::OPTION_API_TOKEN, $claimed->apiToken(), false);
        update_option(Settings::OPTION_SECRET, $claimed->webhookSecret(), false);
        $this->rememberLicense($claimed->license());

        // The key alone says "connected", so a torn write never reads as connected.
        update_option(Settings::OPTION_LICENSE_KEY, strtoupper($claimed->licenseKey()), false);
    }

    /**
     * Keeps the licence facts the backend last gave, with when it gave them.
     *
     * @param array<string, mixed> $license The licence as the backend describes it; only the known keys are kept.
     */
    public function rememberLicense(array $license): void {

        $existing = $this->settings->licenseMeta();

        $keep               = array_intersect_key($license, array_flip(self::LICENSE_META_KEYS));
        $keep['checked_at'] = gmdate('c');

        update_option(Settings::OPTION_LICENSE_META, array_merge($existing, $keep), false);
    }

    /**
     * Drops the licence key, the API token and the licence id; the webhook secret stays so deliveries in flight still verify.
     */
    public function forgetLicense(): void {

        delete_option(Settings::OPTION_LICENSE_KEY);
        delete_option(Settings::OPTION_API_TOKEN);
        delete_option(Settings::OPTION_LICENSE_ID);
    }

    /**
     * Drops everything the handshake left, the install nonce included, and leaves the catalogue alone.
     */
    public function forgetAll(): void {

        $this->forgetLicense();
        delete_option(Settings::OPTION_SECRET);
        delete_option(Settings::OPTION_SECRET_PREVIOUS);
        delete_option(Settings::OPTION_LICENSE_META);
        delete_option(Settings::OPTION_INSTALL_NONCE);
    }

    /**
     * Moves a different outgoing secret to the previous slot, so a delivery already signed with it still verifies.
     *
     * @param string $newSecret The secret about to be written.
     */
    private function keepOutgoingSecret(string $newSecret): void {

        $existingSecret = get_option(Settings::OPTION_SECRET, '');

        if (!is_string($existingSecret) || $existingSecret === '' || $existingSecret === $newSecret) {
            return;
        }

        update_option(Settings::OPTION_SECRET_PREVIOUS, $existingSecret, false);
    }
}
