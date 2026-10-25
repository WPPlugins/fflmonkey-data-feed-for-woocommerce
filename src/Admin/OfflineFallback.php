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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\Fallback\Tiles;
use Fflmonkey\Feed\Admin\Fallback\LocalFacts;
use Fflmonkey\Feed\Admin\Views\FallbackViews;
use Fflmonkey\Feed\Admin\Fallback\LocalCounts;

/**
 * The Data Feed page's local half: this store's facts and the controls that need no answer from FFL Monkey.
 */
final class OfflineFallback {

    /** The panel the connection actions' script swaps after an action. */
    public const PANEL_ID = 'ffl-feed-panel';

    /**
     * Draws the panel: the tiles, this store, the first import, and the connection controls.
     *
     * @param Settings $settings This store's settings.
     *
     * @return void
     */
    public function render(Settings $settings): void {

        $facts = $this->facts($settings);
        $tiles = new Tiles(new LocalCounts(), Plugin::instance()->heartbeat()->last());

        FallbackViews::open();
        FallbackViews::tiles($tiles->all());
        FallbackViews::retryingNotice($tiles->retrying());
        FallbackViews::storeSection($facts);
        FallbackViews::importSection($facts['sync']);
        FallbackViews::connectionSection($facts['connected']);
        FallbackViews::close();
    }

    /**
     * This store's local facts as data, for the panel and for the merchant's screens.
     *
     * @param Settings $settings This store's settings.
     *
     * @return array<string, mixed> Connection, licence, credentials present or absent, and the import's state.
     */
    public function facts(Settings $settings): array {

        return LocalFacts::read($settings, Plugin::instance()->initialSync()->state());
    }
}
