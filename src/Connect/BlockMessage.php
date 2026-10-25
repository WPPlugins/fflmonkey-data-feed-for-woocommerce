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

/**
 * The sentence a refused licence is explained with.
 */
final class BlockMessage {

    /**
     * Describes a refusal from `/plugin/token` in the merchant's terms.
     *
     * @param string $reason The backend's `error` code.
     * @param array<string, mixed> $body The decoded refusal, which may name the domains or the licence's status.
     *
     * @return string One or two sentences for the notice.
     */
    public static function describe(string $reason, array $body): string {

        switch ($reason) {
            case 'domain_mismatch':
                return self::domainMismatch($body);
            case 'license_suspended':
                return sprintf(
                    /* translators: %s: the licence's status, such as "suspended". */
                    __('This licence is %s. Your catalogue is untouched; sync is paused.', 'fflmonkey-data-feed-for-woocommerce'),
                    self::statusWord($body['status'] ?? null)
                );
            case 'product_unservable':
                return __('This licence key is for FFL Checkout, not the Data Feed. Your catalogue is untouched; connect this store with its Data Feed licence.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('The licence key this store was using is no longer recognised. It has been cleared.', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * The line under the licence page's title for a refusal from `/plugin/token`.
     *
     * @param string $reason The backend's `error` code.
     * @param array<string, mixed> $body The decoded refusal, which may name the domains or the licence's status.
     *
     * @return string One or two sentences for the card.
     */
    public static function cardLine(string $reason, array $body): string {

        switch ($reason) {
            case 'domain_mismatch':
                return self::domainMismatchLine($body);
            case 'license_suspended':
                return sprintf(
                    /* translators: %s: the licence's status, such as "suspended". */
                    __('The licence is %s. Your catalogue is untouched; sync is paused.', 'fflmonkey-data-feed-for-woocommerce'),
                    self::statusWord($body['status'] ?? null)
                );
            case 'product_unservable':
                return __('Nothing is wrong with the key, and the plugin keeps it. Reconnect and choose a Data Feed licence.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('The licence key this store was using is no longer recognised, so it has been cleared.', 'fflmonkey-data-feed-for-woocommerce');
        }
    }

    /**
     * The card's line for a licence held by another store, naming the domains the refusal carries, or else its reason.
     *
     * @param array<string, mixed> $body The decoded refusal.
     *
     * @return string The sentences.
     */
    private static function domainMismatchLine(array $body): string {

        $bound     = is_string($body['bound_domain'] ?? null) ? $body['bound_domain'] : null;
        $requested = is_string($body['requested_domain'] ?? null) ? $body['requested_domain'] : null;
        $reason    = is_string($body['reason'] ?? null) ? trim($body['reason']) : '';

        if ($bound === null && $reason !== '') {
            return $reason;
        }

        if ($bound === null) {
            return __('This licence is connected to another store\'s address. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($requested === null) {
            /* translators: %s: the domain the licence is connected to. */
            return sprintf(__('It is connected to %s, not to this store. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce'), $bound);
        }

        return sprintf(
            /* translators: 1: the domain the licence is connected to, 2: this store's domain. */
            __('It is connected to %1$s, and this store is %2$s. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce'),
            $bound,
            $requested
        );
    }

    /**
     * A licence held by another store, naming the domains the refusal carries, or else its reason.
     *
     * @param array<string, mixed> $body The decoded refusal.
     *
     * @return string The sentences.
     */
    private static function domainMismatch(array $body): string {

        $bound     = is_string($body['bound_domain'] ?? null) ? $body['bound_domain'] : null;
        $requested = is_string($body['requested_domain'] ?? null) ? $body['requested_domain'] : null;
        $reason    = is_string($body['reason'] ?? null) ? trim($body['reason']) : '';

        if ($bound === null && $reason !== '') {
            return $reason;
        }

        if ($bound === null) {
            return __('This licence is connected to another store\'s address. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($requested === null) {
            /* translators: %s: the domain the licence is connected to. */
            return sprintf(__('This licence is connected to %s, not to this store. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce'), $bound);
        }

        return sprintf(
            /* translators: 1: the domain the licence is connected to, 2: this store's domain. */
            __('This licence is connected to %1$s, and this store is %2$s. A licence belongs to one store.', 'fflmonkey-data-feed-for-woocommerce'),
            $bound,
            $requested
        );
    }

    /**
     * A licence status as the merchant reads it.
     *
     * @param mixed $status The status the refusal named, if any.
     *
     * @return string The status in the store's language; "not active" when none was named.
     */
    private static function statusWord($status): string {

        if (!is_string($status) || $status === '') {
            return __('not active', 'fflmonkey-data-feed-for-woocommerce');
        }

        switch ($status) {
            case 'suspended':
                return __('suspended', 'fflmonkey-data-feed-for-woocommerce');
            case 'canceled':
                return __('canceled', 'fflmonkey-data-feed-for-woocommerce');
            case 'pending':
                return __('pending', 'fflmonkey-data-feed-for-woocommerce');
            case 'active':
                return __('active', 'fflmonkey-data-feed-for-woocommerce');
        }

        return $status;
    }
}
