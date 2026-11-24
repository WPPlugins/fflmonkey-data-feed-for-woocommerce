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

namespace Fflmonkey\Feed\Boot;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Catalog\ProductLocator;
use Fflmonkey\Feed\Catalog\DuplicationGuard;
use Fflmonkey\Feed\Catalog\RemoteImageFilters;
use Fflmonkey\Feed\Http\ConnectProofController;

/**
 * What runs on every request: the canonical-id index, the CDN image filters, the REST routes and the duplicate guard.
 */
final class StorefrontHooks {

    /**
     * @readonly
     *
     * @var Plugin
     */
    private $plugin;

    /**
     * Takes the graph the hooks resolve their services from.
     *
     * @param Plugin $plugin The composition root.
     */
    public function __construct(Plugin $plugin) {

        $this->plugin = $plugin;
    }

    /**
     * Keeps the canonical-id index honest when a product leaves by a route this plugin did not drive, and resolves CDN images everywhere.
     *
     * @return void
     */
    public function registerProductHooks(): void {

        add_action('deleted_post', static function ($postId, $post = null): void {

            if ($post === null || in_array($post->post_type ?? '', ['product', 'product_variation'], true)) {
                (new ProductLocator())->forget((int) $postId);
            }
        }, 10, 2);

        (new RemoteImageFilters())->register();
    }

    /**
     * Registers the inbox, the connect proof, the catalog visibility call and the website health call under `fflmonkey/v1`.
     *
     * @return void
     */
    public function registerRestRoutes(): void {

        $plugin = $this->plugin;

        add_action('rest_api_init', static function () use ($plugin): void {

            $plugin->inboxController()->registerRoutes();
            (new ConnectProofController())->registerRoutes();
            $plugin->catalogVisibilityController()->registerRoutes();
            $plugin->healthController()->registerRoutes();
        });
    }

    /**
     * Makes a duplicated product the merchant's own, on every request since duplication is an admin-ajax POST.
     *
     * @return void
     */
    public function registerDuplicationGuard(): void {

        (new DuplicationGuard())->register();
    }
}
