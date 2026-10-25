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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

use WC_Order;
use WC_Order_Item_Shipping;

/**
 * Where an order's parcels go, read from the order: FFL Checkout's dealer, the shipping address, or collection at the store.
 */
final class OrderShipTo {

    /** FFL Checkout's order meta: how the buyer chose to receive the firearm. */
    public const DEALER_OPTION_META = '_fflmonkey_option';

    /** FFL Checkout's order meta: the dealer's address as JSON. */
    public const DEALER_ADDRESS_META = '_fflmonkey_dealer_address_json';

    /** Shipping methods that mean the buyer collects at the store. */
    private const PICKUP_METHODS = ['local_pickup', 'pickup_location'];

    /** FFL Checkout's shipping line types that carry the dealer parcel. */
    private const DEALER_PARCELS = ['ffl', 'store_pickup', 'ffl_pending'];

    /**
     * The facts the plan request is built from.
     *
     * @param WC_Order $order The order.
     *
     * @return array{dealer_option: string|null, dealer_state: string|null, dealer_city: string|null, address_state: string|null, address_city: string|null, is_pickup: bool, store_state: string|null} The facts.
     */
    public static function read(WC_Order $order): array {

        $option = $order->get_meta(self::DEALER_OPTION_META, true);

        return [
            'dealer_option' => is_string($option) && $option !== '' ? $option : null,
            'dealer_state'  => self::dealerState($order),
            'dealer_city'   => self::city(self::dealerAddress($order)['city'] ?? null),
            'address_state' => self::addressState($order),
            'address_city'  => self::city($order->get_shipping_city() !== '' ? $order->get_shipping_city() : $order->get_billing_city()),
            'is_pickup'     => self::isPickup($order),
            'store_state'   => self::storeState(),
        ];
    }

    /**
     * The dealer's state from FFL Checkout's stored address.
     *
     * @param WC_Order $order The order.
     *
     * @return string|null The two-letter state, or null when there is no dealer address.
     */
    private static function dealerState(WC_Order $order): ?string {

        $address = self::dealerAddress($order);

        return $address === [] ? null : self::state($address['state'] ?? null);
    }

    /**
     * FFL Checkout's stored dealer address.
     *
     * @param WC_Order $order The order.
     *
     * @return array<string,mixed> The address; empty when there is none.
     */
    private static function dealerAddress(WC_Order $order): array {

        $json    = $order->get_meta(self::DEALER_ADDRESS_META, true);
        $address = is_string($json) && $json !== '' ? json_decode($json, true) : null;

        return is_array($address) ? $address : [];
    }

    /**
     * A town's name as the box prints it.
     *
     * @param mixed $value The stored value.
     *
     * @return string|null The name, or null when there is none.
     */
    private static function city($value): ?string {

        if (!is_string($value) || trim($value) === '') {
            return null;
        }

        return trim($value);
    }

    /**
     * The state of the order's shipping address, or of its billing address when it has none.
     *
     * @param WC_Order $order The order.
     *
     * @return string|null The two-letter US state, or null.
     */
    private static function addressState(WC_Order $order): ?string {

        $country = $order->get_shipping_country() !== '' ? $order->get_shipping_country() : $order->get_billing_country();

        if ($country !== '' && $country !== 'US') {
            return null;
        }

        $state = $order->get_shipping_state() !== '' ? $order->get_shipping_state() : $order->get_billing_state();

        return self::state($state);
    }

    /**
     * Whether the buyer's own parcel is collected at the store.
     *
     * @param WC_Order $order The order.
     *
     * @return bool True when a non-dealer shipping line uses a pickup method.
     */
    private static function isPickup(WC_Order $order): bool {

        foreach ($order->get_items('shipping') as $line) {
            if (!$line instanceof WC_Order_Item_Shipping) {
                continue;
            }

            if (in_array($line->get_meta('_fflmonkey_dest_type', true), self::DEALER_PARCELS, true)) {
                continue;
            }

            if (in_array($line->get_method_id(), self::PICKUP_METHODS, true)) {
                return true;
            }
        }

        return false;
    }

    /**
     * The store's own state, from WooCommerce's store address.
     *
     * @return string|null The two-letter state, or null.
     */
    private static function storeState(): ?string {

        if (!function_exists('WC') || !isset(WC()->countries)) {
            return null;
        }

        return WC()->countries->get_base_country() === 'US' ? self::state(WC()->countries->get_base_state()) : null;
    }

    /**
     * A two-letter state code, upper case.
     *
     * @param mixed $value The stored value.
     *
     * @return string|null The code, or null when it is not two letters.
     */
    private static function state($value): ?string {

        if (!is_string($value) || preg_match('/^[A-Za-z]{2}$/', trim($value)) !== 1) {
            return null;
        }

        return strtoupper(trim($value));
    }
}
