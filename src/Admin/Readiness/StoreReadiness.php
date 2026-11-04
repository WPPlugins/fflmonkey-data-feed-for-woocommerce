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

namespace Fflmonkey\Feed\Admin\Readiness;

use WC_Shipping_Zone;
use WC_Shipping_Zones;
use Fflmonkey\Feed\Admin\Dashboard\ProductCounts;

/**
 * What this store has that lets it sell, as WooCommerce says: a fact it cannot read here is left out, and the screens show nothing for it.
 */
final class StoreReadiness {

    /** FFL Checkout's text domain, which names it in the installed plugins whatever folder it sits in. */
    private const CHECKOUT_TEXT_DOMAIN = 'ffl-monkey-checkout-for-woocommerce';

    /** Its main class, there only while it is active. */
    private const CHECKOUT_CLASS = 'Fflmonkey\\Checkout\\Plugin';

    /** Its licence key, set once it is connected; the constant wins over the option, as on every setting. */
    private const CHECKOUT_LICENSE_OPTION   = 'fflmonkey_checkout_license_key';
    private const CHECKOUT_LICENSE_CONSTANT = 'FFLMONKEY_LICENSE_KEY';

    /** Its page in wp-admin. */
    private const CHECKOUT_PAGE = 'admin.php?page=fflmonkey-checkout';

    /**
     * Reads the facts.
     *
     * @return array<string, mixed> The facts, each only when it could be read.
     */
    public static function read(): array {

        return array_filter([
            'products_published' => ProductCounts::read()['published'],
            'products_url'       => admin_url('edit.php?post_type=product'),
            'payments'           => self::payments(),
            'shipping'           => self::shipping(),
            'coming_soon'        => self::comingSoon(),
            'ffl_checkout'       => self::checkout(),
        ], static function ($fact): bool {

            return $fact !== null;
        });
    }

    /**
     * The payment methods switched on.
     *
     * @return array{enabled: int, url: string}|null The count and where they are set up, or null without WooCommerce's gateways.
     */
    private static function payments(): ?array {

        if (!function_exists('WC') || WC()->payment_gateways() === null) {
            return null;
        }

        $enabled = array_filter(WC()->payment_gateways()->payment_gateways(), static function ($gateway): bool {

            return ($gateway->enabled ?? 'no') === 'yes';
        });

        return ['enabled' => count($enabled), 'url' => admin_url('admin.php?page=wc-settings&tab=checkout')];
    }

    /**
     * The shipping zones with a method switched on, the rest of the world among them; none while shipping is off.
     *
     * @return array{count: int, url: string}|null The count and where they are set up, or null without WooCommerce's zones.
     */
    private static function shipping(): ?array {

        if (!function_exists('wc_shipping_enabled') || !class_exists(WC_Shipping_Zones::class)) {
            return null;
        }

        return ['count' => wc_shipping_enabled() ? self::zonesWithAMethod() : 0, 'url' => admin_url('admin.php?page=wc-settings&tab=shipping')];
    }

    /**
     * Counts the zones a parcel can be quoted in.
     *
     * @return int The count.
     */
    private static function zonesWithAMethod(): int {

        $count = 0;

        foreach (array_merge([0], array_keys(WC_Shipping_Zones::get_zones())) as $zoneId) {
            $zone = WC_Shipping_Zones::get_zone((int) $zoneId);

            if ($zone instanceof WC_Shipping_Zone && $zone->get_shipping_methods(true) !== []) {
                $count++;
            }
        }

        return $count;
    }

    /**
     * Whether the store hides behind WooCommerce's Coming soon.
     *
     * @return array{is_on: bool, url: string}|null The switch and where it is changed, or null on a WooCommerce without it.
     */
    private static function comingSoon(): ?array {

        $comingSoon = get_option('woocommerce_coming_soon', null);

        if ($comingSoon === null) {
            return null;
        }

        return ['is_on' => $comingSoon === 'yes', 'url' => admin_url('admin.php?page=wc-settings&tab=site-visibility')];
    }

    /**
     * FFL Checkout on this store, and where to go next: its page, the plugins list to switch it on, or WordPress's search to add it.
     *
     * @return array{is_installed: bool, is_connected: bool, url: string} The facts.
     */
    private static function checkout(): array {

        if (class_exists(self::CHECKOUT_CLASS)) {
            return ['is_installed' => true, 'is_connected' => self::isCheckoutConnected(), 'url' => admin_url(self::CHECKOUT_PAGE)];
        }

        if (self::isCheckoutOnDisk()) {
            return ['is_installed' => true, 'is_connected' => false, 'url' => admin_url('plugins.php')];
        }

        return ['is_installed' => false, 'is_connected' => false, 'url' => admin_url('plugin-install.php?tab=search&type=term&s=' . self::CHECKOUT_TEXT_DOMAIN)];
    }

    /**
     * Whether FFL Checkout holds a licence key.
     *
     * @return bool True once it is connected.
     */
    private static function isCheckoutConnected(): bool {

        if (defined(self::CHECKOUT_LICENSE_CONSTANT) && (string) constant(self::CHECKOUT_LICENSE_CONSTANT) !== '') {
            return true;
        }

        return (string) get_option(self::CHECKOUT_LICENSE_OPTION, '') !== '';
    }

    /**
     * Whether FFL Checkout is among the installed plugins.
     *
     * @return bool True when one carries its text domain.
     */
    private static function isCheckoutOnDisk(): bool {

        if (!function_exists('get_plugins')) {
            require_once ABSPATH . 'wp-admin/includes/plugin.php';
        }

        foreach (get_plugins() as $plugin) {
            if (($plugin['TextDomain'] ?? '') === self::CHECKOUT_TEXT_DOMAIN) {
                return true;
            }
        }

        return false;
    }
}
