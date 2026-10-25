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

namespace Fflmonkey\Feed\Catalog\Attributes;

use WP_Error;
use Fflmonkey\Feed\Support\PluginLog;

// The query takes the taxonomy and term id as prepared values, never raw input.
// phpcs:disable WordPress.DB.DirectDatabaseQuery

/**
 * Finds or makes the term a filter value is filed under.
 */
final class AttributeTerms {

    /**
     * The value's term in the attribute's taxonomy, made when missing: in natural order in an attribute the plugin made, last in the store's own.
     *
     * @param string $taxonomy The attribute's taxonomy.
     * @param string $value The value.
     * @param bool $isMadeAttribute Whether the plugin made the attribute.
     *
     * @return int|null The term id, or null when no term could be made.
     */
    public function termId(string $taxonomy, string $value, bool $isMadeAttribute): ?int {

        $existing = term_exists($value, $taxonomy);

        if (is_array($existing) && isset($existing['term_id'])) {
            return (int) $existing['term_id'];
        }

        $inserted = wp_insert_term($value, $taxonomy);

        if (!$inserted instanceof WP_Error) {
            $termId = (int) $inserted['term_id'];

            update_term_meta($termId, TermOrder::META_KEY, $isMadeAttribute ? TermOrder::key($value) : TermOrder::after($this->highestOrder($taxonomy, $termId)));

            return $termId;
        }

        // Another worker made it between the lookup and the insert.
        if ($inserted->get_error_code() === 'term_exists') {
            return (int) $inserted->get_error_data('term_exists');
        }

        PluginLog::write('warning', sprintf('Value "%s" could not be added to %s and stays on the product as text: %s', $value, $taxonomy, $inserted->get_error_message()));

        return null;
    }

    /**
     * The highest `order` among the attribute's other terms.
     *
     * @param string $taxonomy The attribute's taxonomy.
     * @param int $termId The term just made, left out.
     *
     * @return string|null The order, or null when no other term has one.
     */
    private function highestOrder(string $taxonomy, int $termId): ?string {

        global $wpdb;

        $highest = $wpdb->get_var($wpdb->prepare(
            "SELECT MAX(CAST(m.meta_value AS DECIMAL(20,6)))
               FROM {$wpdb->termmeta} m
               INNER JOIN {$wpdb->term_taxonomy} t ON t.term_id = m.term_id
              WHERE t.taxonomy = %s
                AND m.meta_key = %s
                AND m.term_id <> %d",
            $taxonomy,
            TermOrder::META_KEY,
            $termId
        ));

        return $highest === null ? null : (string) $highest;
    }
}
