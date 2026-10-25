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

namespace Fflmonkey\Feed\Admin\Fallback;

/**
 * The four tiles at the top of the panel: products, the catalogue, updates applied and updates waiting.
 */
final class Tiles {

    /**
     * @readonly
     *
     * @var array{published: int, draft: int, total: int}
     */
    private $products;

    /**
     * @readonly
     *
     * @var array{applied_24h: int, waiting: int, retrying: int}
     */
    private $activity;

    /**
     * @readonly
     *
     * @var int
     */
    private $catalogTotal;

    /**
     * @readonly
     *
     * @var int
     */
    private $behind;

    /**
     * Counts the tiles' numbers.
     *
     * @param LocalCounts $counts This store's counts.
     * @param array<string, mixed>|null $lastHeartbeat The last heartbeat's reply, or null when none was recorded.
     */
    public function __construct(LocalCounts $counts, ?array $lastHeartbeat) {

        $this->products     = $counts->products();
        $this->activity     = $counts->activity();
        $this->catalogTotal = is_array($lastHeartbeat) ? (int) ($lastHeartbeat['catalog_total'] ?? 0) : 0;
        $this->behind       = is_array($lastHeartbeat) ? (int) ($lastHeartbeat['events_behind'] ?? 0) : 0;
    }

    /**
     * The tiles, in the order they are shown.
     *
     * @return list<array{label: string, value: string, note: string, warn: bool}> Each tile's label, number, note and whether it warns.
     */
    public function all(): array {

        return [
            $this->productsTile(),
            $this->catalogueTile(),
            $this->appliedTile(),
            $this->waitingTile(),
        ];
    }

    /**
     * How many received updates have failed at least once.
     *
     * @return int The count.
     */
    public function retrying(): int {

        return $this->activity['retrying'];
    }

    /**
     * Products published from this feed, with the drafted count when there is one.
     *
     * @return array{label: string, value: string, note: string, warn: bool}
     */
    private function productsTile(): array {

        $note = $this->products['draft'] > 0
            ? sprintf(
                /* translators: %s: number of drafted products. */
                __('published · %s drafted', 'fflmonkey-data-feed-for-woocommerce'),
                number_format($this->products['draft'])
            )
            : __('products published from this feed', 'fflmonkey-data-feed-for-woocommerce');

        return self::tile(__('Products imported', 'fflmonkey-data-feed-for-woocommerce'), number_format($this->products['published']), $note);
    }

    /**
     * The catalogue's size at the last heartbeat, the one remote figure, read from what was stored.
     *
     * @return array{label: string, value: string, note: string, warn: bool}
     */
    private function catalogueTile(): array {

        if ($this->catalogTotal > 0) {
            return self::tile(
                __('Available to you', 'fflmonkey-data-feed-for-woocommerce'),
                number_format($this->catalogTotal),
                __('in our catalogue at the last check', 'fflmonkey-data-feed-for-woocommerce')
            );
        }

        return self::tile(
            __('Available to you', 'fflmonkey-data-feed-for-woocommerce'),
            __('Not known', 'fflmonkey-data-feed-for-woocommerce'),
            __('no heartbeat recorded yet', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * Updates applied in the last day.
     *
     * @return array{label: string, value: string, note: string, warn: bool}
     */
    private function appliedTile(): array {

        return self::tile(
            __('Updates applied', 'fflmonkey-data-feed-for-woocommerce'),
            number_format($this->activity['applied_24h']),
            __('in the last 24 hours', 'fflmonkey-data-feed-for-woocommerce')
        );
    }

    /**
     * Updates queued here, and those the backend says this store never received.
     *
     * @return array{label: string, value: string, note: string, warn: bool}
     */
    private function waitingTile(): array {

        $note = $this->behind > 0
            ? sprintf(
                /* translators: %s: number of updates the backend says this store has not received. */
                __('queued here · %s not received', 'fflmonkey-data-feed-for-woocommerce'),
                number_format($this->behind)
            )
            : __('queued on this store', 'fflmonkey-data-feed-for-woocommerce');

        return self::tile(
            __('Waiting to apply', 'fflmonkey-data-feed-for-woocommerce'),
            number_format($this->activity['waiting']),
            $note,
            $this->activity['waiting'] > 0 || $this->behind > 0
        );
    }

    /**
     * One tile.
     *
     * @param string $label The tile's label.
     * @param string $value The number, formatted.
     * @param string $note What the number is.
     * @param bool $warn Whether the tile warns.
     *
     * @return array{label: string, value: string, note: string, warn: bool}
     */
    private static function tile(string $label, string $value, string $note, bool $warn = false): array {

        return ['label' => $label, 'value' => $value, 'note' => $note, 'warn' => $warn];
    }
}
