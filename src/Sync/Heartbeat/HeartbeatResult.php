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

namespace Fflmonkey\Feed\Sync\Heartbeat;

/**
 * The two shapes a check-in records: a request that failed, or a reply beside this store's own numbers.
 */
final class HeartbeatResult {

    /**
     * The request failed. What ran before it still counts.
     *
     * @param string $error Why.
     * @param int $recovered How many unfinished events were re-queued.
     * @param string|null $storeCategories What the category report did, when there was one.
     * @param string $reference The reference the failure was logged under.
     *
     * @return array<string,mixed> The result.
     */
    public static function failed(string $error, int $recovered, ?string $storeCategories, string $reference = ''): array {

        $result = ['ok' => false, 'error' => $error, 'reference' => $reference, 'at' => gmdate('c'), 'recovered' => $recovered];

        if ($storeCategories !== null) {
            $result['store_categories'] = $storeCategories;
        }

        return $result;
    }

    /**
     * The reply, beside what this store holds.
     *
     * @param string $cursor The cursor this store sent.
     * @param HeartbeatReply $reply The backend's answer.
     * @param int $localProducts How many products this plugin owns here.
     * @param int $recovered How many unfinished events were re-queued.
     * @param bool $walkRestarted Whether a dead walk was restarted.
     * @param string|null $storeCategories What the category report did, when there was one.
     *
     * @return array<string,mixed> The result.
     */
    public static function succeeded(
        string $cursor,
        HeartbeatReply $reply,
        int $localProducts,
        int $recovered,
        bool $walkRestarted,
        ?string $storeCategories
    ): array {

        $result = [
            'ok'             => true,
            'at'             => gmdate('c'),
            'sent_cursor'    => $cursor,
            'latest_cursor'  => $reply->latestCursor(),
            'events_behind'  => $reply->eventsBehind(),
            'catalog_total'  => $reply->catalogTotal(),
            'local_products' => $localProducts,
            'recovered'      => $recovered,
            'actions'        => $reply->actions(),
        ];

        if ($reply->productsUpdated() !== null) {
            $result['products_updated_24h'] = $reply->productsUpdated();
        }

        if ($walkRestarted) {
            $result['walk_restarted'] = true;
        }

        if ($storeCategories !== null) {
            $result['store_categories'] = $storeCategories;
        }

        return $result;
    }
}
