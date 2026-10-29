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

namespace Fflmonkey\Feed\Admin\Views;

/**
 * The plugin's version at the foot of its page, with a tick when it is the newest, and a tooltip on hover or focus saying whether it is up to date.
 */
final class VersionViews {

    /**
     * Prints the version line.
     *
     * @param array{version: string, is_newest: bool, newer: string} $status What VersionStatus::describe() answered.
     *
     * @return void
     */
    public static function foot(array $status): void {

        ?><p class="ffl-version"><span class="ffl-version__line" tabindex="0" aria-describedby="ffl-version-tip"><?php
        /* translators: %s: the plugin's version, such as 1.3.1. */
        echo esc_html(sprintf(__('Version: %s', 'fflmonkey-data-feed-for-woocommerce'), $status['version']));

        if ($status['is_newest']) {
            self::newestMark();
        }

        if ($status['newer'] !== '') {
            self::newerNote($status['newer']);
        }
        ?><span class="ffl-version__tip" id="ffl-version-tip" role="tooltip"><?php echo esc_html(self::tooltip($status)); ?></span></span></p><?php
    }

    /**
     * What the line's tooltip says: up to date, a new version out, or not known.
     *
     * @param array{version: string, is_newest: bool, newer: string} $status What VersionStatus::describe() answered.
     *
     * @return string The sentence.
     */
    private static function tooltip(array $status): string {

        if ($status['is_newest']) {
            return __('Up to date: you have the newest version.', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($status['newer'] !== '') {
            /* translators: %s: the newest released version, such as 1.3.1. */
            return sprintf(__('A new version is available: %s.', 'fflmonkey-data-feed-for-woocommerce'), $status['newer']);
        }

        return __('Could not check for a newer version.', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * The tick, with its meaning for screen readers.
     *
     * @return void
     */
    private static function newestMark(): void {

        ?> <span class="dashicons dashicons-yes-alt ffl-version-newest" aria-hidden="true"></span><span class="screen-reader-text"><?php echo esc_html__('This is the newest version.', 'fflmonkey-data-feed-for-woocommerce'); ?></span><?php
    }

    /**
     * The newer version that is out.
     *
     * @param string $newer The newest released version.
     *
     * @return void
     */
    private static function newerNote(string $newer): void {

        ?> <span class="ffl-version-newer"><?php
        /* translators: %s: the newest released version, such as 1.3.1. */
        echo esc_html(sprintf(__('(%s is available)', 'fflmonkey-data-feed-for-woocommerce'), $newer));
        ?></span><?php
    }
}
