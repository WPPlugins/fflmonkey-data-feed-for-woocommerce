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

// The lock name is the table prefix, never input.
// phpcs:disable WordPress.DB.DirectDatabaseQuery
// phpcs:disable WordPress.DB.PreparedSQL

/**
 * The named MySQL lock the heartbeat and the attribute re-file's batches take to change the pass.
 */
final class AttributeRefileLock {

    private const TIMEOUT_SECONDS = 10;

    /**
     * Takes the lock.
     *
     * @return string|null The lock name, or null when the lock could not be taken.
     */
    public function acquire(): ?string {

        global $wpdb;

        $name = sprintf('fflmonkey_feed_attribute_refile_%s', $wpdb->prefix);

        $answer = $wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s, %d)', $name, self::TIMEOUT_SECONDS));

        return $answer === '1' ? $name : null;
    }

    /**
     * Releases a lock that acquire() took.
     *
     * @param string|null $name The lock name, or null when none was taken.
     *
     * @return void
     */
    public function release(?string $name): void {

        global $wpdb;

        if ($name === null) {
            return;
        }

        $wpdb->query($wpdb->prepare('SELECT RELEASE_LOCK(%s)', $name));
    }
}
