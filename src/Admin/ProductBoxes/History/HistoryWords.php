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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * The Log tab's lines in the merchant's words, the same sentences as the merchant's product page: what happened, why, and when.
 */
final class HistoryWords {

    /**
     * What happened.
     *
     * @param array<string,mixed> $what The sentence HistoryLines chose, with its facts.
     *
     * @return string The sentence.
     */
    public static function what(array $what): string {

        $say = (string) $what['say'];

        if (strpos($say, 'store_') === 0) {
            return StoreWords::what($what);
        }

        if (strpos($say, 'distributor_') === 0) {
            return DistributorWords::what($what);
        }

        if (strpos($say, 'catalog_') === 0) {
            return CatalogWords::what($what);
        }

        return __('Added to the FFL Monkey catalog.', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * Why a store change happened.
     *
     * @param array{reason: string, setting: array{key: string, value: mixed}|null}|null $why The reason, or null for a line that is not a store change.
     *
     * @return string The sentence, or '' when there is none to give.
     */
    public static function why(?array $why): string {

        return $why === null ? '' : StoreWords::why($why);
    }

    /**
     * When it happened, in the site's time zone: the year only when it is not this one.
     *
     * @param string $iso The moment, ISO 8601.
     *
     * @return string The date and time, or '' for an unreadable time.
     */
    public static function when(string $iso): string {

        $time = strtotime($iso);

        if ($time === false) {
            return '';
        }

        $isThisYear = wp_date('Y', $time) === wp_date('Y');

        return (string) wp_date($isThisYear ? 'M j, g:i a' : 'M j, Y, g:i a', $time);
    }
}
