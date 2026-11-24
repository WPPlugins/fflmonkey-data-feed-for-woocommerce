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
use Fflmonkey\Feed\Admin\SharedMenu;
use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\SalesBridge;
use Fflmonkey\Feed\Admin\CoreUpdateNag;
use Fflmonkey\Feed\Admin\LicenseNotices;
use Fflmonkey\Feed\Admin\CatalogueBridge;
use Fflmonkey\Feed\Admin\DashboardWidget;
use Fflmonkey\Feed\Admin\ProductEditLink;
use Fflmonkey\Feed\Admin\ReadinessBridge;
use Fflmonkey\Feed\Admin\ProductMetaBoxes;
use Fflmonkey\Feed\Admin\SchedulerNotices;
use Fflmonkey\Feed\Admin\HealthSharingBridge;
use Fflmonkey\Feed\Admin\OrderFulfillmentBox;
use Fflmonkey\Feed\Admin\OrderComplianceNotice;

/**
 * Everything the plugin adds to wp-admin: the menu and page, the boxes, the notices and the widget.
 */
final class AdminHooks {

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
     * Registers the menu, the one Data Feed page, the product and order boxes, and an order's compliance notice.
     *
     * @return void
     */
    public function registerScreens(): void {

        // The shared parent first: WordPress drops a submenu whose parent does not exist yet.
        SharedMenu::register();
        CoreUpdateNag::register();
        (new ConnectPage())->register();
        (new ProductMetaBoxes($this->plugin->settings()))->register();
        (new OrderFulfillmentBox($this->plugin->settings()))->register();
        (new OrderComplianceNotice($this->plugin->settings()))->register();
    }

    /**
     * Registers the licence and scheduler notices, shown on the Dashboard, Plugins and the plugin's own pages.
     *
     * @return void
     */
    public function registerNotices(): void {

        (new LicenseNotices())->register();
        (new SchedulerNotices($this->plugin->settings()))->register();
    }

    /**
     * Registers the sales and readiness bridges for the screens' Home, and the Dashboard widget.
     *
     * @return void
     */
    public function registerSales(): void {

        (new SalesBridge())->register();
        (new ReadinessBridge())->register();
        (new DashboardWidget())->register();
    }

    /**
     * Registers the catalogue bridge the Categories screen makes and removes categories through.
     *
     * @return void
     */
    public function registerCatalogue(): void {

        (new CatalogueBridge())->register();
    }

    /**
     * Registers the lookup the Product feed's detail page opens a product in WordPress through.
     *
     * @return void
     */
    public function registerProductLinks(): void {

        (new ProductEditLink())->register();
    }

    /**
     * Registers the bridge Settings turns the website health report on or off through.
     *
     * @return void
     */
    public function registerSettings(): void {

        (new HealthSharingBridge())->register();
    }
}
