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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

use WC_Product;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * What the Distributors tab shows: the backend's kept answer, a fresh one, or what the store saved while it waits or when it cannot ask.
 */
final class SourcesPanel {

    public const STATUS_LOADED = 'loaded';

    public const STATUS_PENDING = 'pending';

    public const STATUS_OFFLINE = 'offline';

    public const STATUS_FAILED = 'failed';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the panel.
     *
     * @param Settings $settings Whether, and how, the store can ask the backend.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The tab at page load, which never waits for the backend: the kept answer, else what the store saved.
     *
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     *
     * @return array<string,mixed> The panel's state.
     */
    public function initial(int $postId, string $canonicalId): array {

        $kept = SourcesCache::get($canonicalId);

        if ($kept !== null) {
            return $this->state(self::STATUS_LOADED, $postId, $canonicalId, SourcesRows::fromAnswer($kept));
        }

        $status = $this->settings->canCallBackend() ? self::STATUS_PENDING : self::STATUS_OFFLINE;

        return $this->state($status, $postId, $canonicalId, SourcesRows::fromSaved(self::saved($postId)));
    }

    /**
     * The tab once the backend is asked: its answer, kept for next time, or what the store saved and why.
     *
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     *
     * @return array<string,mixed> The panel's state.
     */
    public function fetch(int $postId, string $canonicalId): array {

        $kept = SourcesCache::get($canonicalId);

        if ($kept !== null) {
            return $this->state(self::STATUS_LOADED, $postId, $canonicalId, SourcesRows::fromAnswer($kept));
        }

        try {
            $answer = (new SourcesClient($this->settings))->sources($canonicalId);
        } catch (BackendException $exception) {
            $reference = PluginLog::write('warning', sprintf('Sources for product %s failed: %s', $canonicalId, $exception->getMessage()), $exception->reference());
            $state     = $this->state(self::STATUS_FAILED, $postId, $canonicalId, SourcesRows::fromSaved(self::saved($postId)));

            $state['license_state'] = $exception->licenseState();
            $state['reference']     = ErrorReference::shownFor($exception->status(), $reference);

            return $state;
        }

        SourcesCache::put($canonicalId, $answer);

        return $this->state(self::STATUS_LOADED, $postId, $canonicalId, SourcesRows::fromAnswer($answer));
    }

    /**
     * The state the view prints.
     *
     * @param string $status One of the STATUS_* values.
     * @param int $postId The product's post id.
     * @param string $canonicalId The product's canonical id.
     * @param array{rows: list<array<string,mixed>>, price: array<string,string>} $built The rows and the price.
     *
     * @return array<string,mixed> The state.
     */
    private function state(string $status, int $postId, string $canonicalId, array $built): array {

        return [
            'status'        => $status,
            'post_id'       => $postId,
            'rows'          => $built['rows'],
            'price'         => $built['price'],
            'link'          => DataFeedLink::forProduct($canonicalId),
            'license_state' => null,
            'reference'     => '',
        ];
    }

    /**
     * What the store saved about the source its price came from.
     *
     * @param int $postId The product's post id.
     *
     * @return array{source: string, cost: string, map: string, msrp: string, stock: string, price: string} The saved values.
     */
    private static function saved(int $postId): array {

        $product = wc_get_product($postId);
        $stock   = $product instanceof WC_Product ? $product->get_stock_quantity() : null;

        return [
            'source' => (string) get_post_meta($postId, '_fflmonkey_source', true),
            'cost'   => (string) get_post_meta($postId, '_fflmonkey_cost_price', true),
            'map'    => (string) get_post_meta($postId, '_fflmonkey_map_price', true),
            'msrp'   => (string) get_post_meta($postId, '_fflmonkey_msrp_price', true),
            'stock'  => $stock === null ? '' : (string) $stock,
            'price'  => $product instanceof WC_Product ? (string) $product->get_regular_price() : '',
        ];
    }
}
