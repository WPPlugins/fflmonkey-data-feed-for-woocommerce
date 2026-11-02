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

namespace Fflmonkey\Feed\Admin\Connection;

use Fflmonkey\Feed\Plugin;

/**
 * A merchant's request to remove the synced catalogue, gated on the word they typed.
 */
final class TeardownRequest {

    private const CONFIRMATION = 'REMOVE';

    /**
     * Starts the teardown in the background, if the merchant typed the word and none is running.
     *
     * @param string $typed What the merchant typed in the confirmation box.
     *
     * @return array{notice: string, kind: string, applied: bool} The notice, how to style it, and whether a teardown was queued.
     */
    public function begin(string $typed): array {

        if (!self::isConfirmed($typed)) {
            return ActionOutcome::failed(__('Nothing was removed: type REMOVE in the box to confirm.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        if (!Plugin::instance()->cancellationTeardown()->beginOnRequest()) {
            return ActionOutcome::declined(__('A teardown is already running, or WooCommerce\'s scheduler is unavailable. Nothing new was queued.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        // A running import would write the products back.
        Plugin::instance()->initialSync()->pause();

        return ActionOutcome::applied(__('Removing synced products in the background. They are set to draft, not deleted: reconnecting and re-syncing brings them back.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * Whether the typed confirmation is the word, checked here whatever the browser showed.
     *
     * @param string $typed What the merchant typed.
     *
     * @return bool
     */
    private static function isConfirmed(string $typed): bool {

        return strtoupper(trim($typed)) === self::CONFIRMATION;
    }
}
