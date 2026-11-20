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
 * What the backend's answer says about this store.
 */
final class HeartbeatReply {

    /**
     * @readonly
     *
     * @var array<string,mixed>
     */
    private $response;

    /**
     * Wraps the decoded reply.
     *
     * @param array<string,mixed> $response The decoded JSON body.
     */
    public function __construct(array $response) {

        $this->response = $response;
    }

    /**
     * The licence's image lock public key.
     *
     * @return mixed The answer's `image_lock`, null when the backend sent none.
     */
    public function imageLock() {

        return $this->response['image_lock'] ?? null;
    }

    /**
     * How many events the backend holds past this store's cursor.
     *
     * @return int Zero when the reply omitted it.
     */
    public function eventsBehind(): int {

        return (int) ($this->response['events_behind'] ?? 0);
    }

    /**
     * The newest cursor the backend holds.
     *
     * @return string Empty when the reply omitted it.
     */
    public function latestCursor(): string {

        return (string) ($this->response['latest_cursor'] ?? '');
    }

    /**
     * The licence's status as the backend holds it, newer than every licence event up to the latest cursor.
     *
     * @return string|null `active`, `pending`, `suspended` or `canceled`; null when the reply omitted it.
     */
    public function licenseStatus(): ?string {

        $status = $this->response['license_status'] ?? null;

        return is_string($status) && $status !== '' ? $status : null;
    }

    /**
     * Whether the merchant has paused updates.
     *
     * @return bool|null Null when the reply omitted it.
     */
    public function isSyncPaused(): ?bool {

        $isPaused = $this->response['sync_paused'] ?? null;

        return is_bool($isPaused) ? $isPaused : null;
    }

    /**
     * How many products this licence's catalog holds.
     *
     * @return int Zero when the reply omitted it.
     */
    public function catalogTotal(): int {

        return (int) ($this->response['catalog_total'] ?? 0);
    }

    /**
     * How many of the products the store lists changed price or stock in the last 24 hours.
     *
     * @return int|null Null when the reply omitted it.
     */
    public function productsUpdated(): ?int {

        $count = $this->response['products_updated_24h'] ?? null;

        return is_int($count) ? max(0, $count) : null;
    }

    /**
     * The backend's attention list, kept for the Dashboard widget.
     *
     * @return array<int,mixed> Empty when the reply carried none.
     */
    public function actions(): array {

        $actions = $this->response['actions'] ?? null;

        return is_array($actions) ? array_values($actions) : [];
    }

    /**
     * The version of the merchant's category answers.
     *
     * @return mixed Null when the reply omitted it.
     */
    public function categoryMappingVersion() {

        return $this->response['category_mapping_version'] ?? null;
    }

    /**
     * The storefront filter list's version.
     *
     * @return mixed Null when the reply omitted it (a backend from before filter lists).
     */
    public function attributeFiltersVersion() {

        return $this->response['attribute_filters_version'] ?? null;
    }

    /**
     * The store's category mode.
     *
     * @return mixed Null when the reply omitted it.
     */
    public function categoryMode() {

        return $this->response['category_mode'] ?? null;
    }
}
