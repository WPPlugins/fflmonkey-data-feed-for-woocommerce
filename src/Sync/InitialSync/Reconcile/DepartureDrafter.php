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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

use Throwable;
use WC_Product;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * Drafts one departed product through the full WooCommerce save path. Never trashes it, never moves its high-water mark.
 */
final class DepartureDrafter {

    /**
     * Drafts the product and hides it from the catalog; the hooks and the `product_visibility` terms follow.
     *
     * @param int $postId The product's post id.
     * @param int $canonicalId Its canonical id, for the log.
     *
     * @return bool True when the product is a draft now.
     */
    public function draft(int $postId, int $canonicalId): bool {

        $product = wc_get_product($postId);

        if (!$product instanceof WC_Product) {
            PluginLog::write('warning', sprintf(
                'Reconciliation could not load post %d for canonical id %d.',
                $postId,
                $canonicalId
            ));

            return false;
        }

        try {
            $product->set_status('draft');
            $product->set_catalog_visibility('hidden');
            $product->save();
        } catch (Throwable $exception) {
            PluginLog::write('error', sprintf(
                'Reconciliation failed to draft canonical id %d (post %d): %s',
                $canonicalId,
                $postId,
                $exception->getMessage()
            ));

            return false;
        }

        return true;
    }
}
