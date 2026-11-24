<?php

/**
 * Plugin Name:       FFL Monkey Data Feed for WooCommerce
 * Plugin URI:        https://fflmonkey.com/products/data-feed
 * Description:       Sell RSR Group, Lipsey's, Sports South, Davidson's, Chattanooga, Zanders and more from your store, at your prices, with live stock and images, through your own dealer accounts.
 * Version:           0.20.0
 * Requires at least: 6.8
 * Requires PHP:      7.2
 * Requires Plugins:  woocommerce
 * Author:            FFL Monkey
 * Author URI:        https://fflmonkey.com
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       fflmonkey-data-feed-for-woocommerce
 * Domain Path:       /languages
 *
 * @package Fflmonkey\Feed
 *
 * This program is free software; you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation; either version 2 of the License, or (at your option) any later
 * version.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU General Public License for details.
 */

declare(strict_types=1);

namespace Fflmonkey\Feed;

if (!defined('ABSPATH')) {
    exit;
}

const VERSION     = '0.20.0';
const PLUGIN_FILE = __FILE__;

/**
 * `FFLMONKEY_FAST_LANE` is deliberately NOT defined here.
 *
 * The fast lane is on by default and a site turns it off in wp-config.php:
 *
 *     define( 'FFLMONKEY_FAST_LANE', false );
 *
 * Defining it here (even to its own default) would make the constant always
 * `defined()`, which under the plugin's constant-beats-option precedence means
 * the option could never be read and the toggle could never be exercised in a
 * single process. {@see Support\Settings::fastLaneEnabled()} owns the default.
 */
// Prefixed because this file runs at global scope, where a bare `$autoload`
// would collide with anything else on the site using the same obvious name.
$fflmonkey_feed_autoload = __DIR__ . '/vendor/autoload.php';

if (!file_exists($fflmonkey_feed_autoload)) {
    add_action('admin_notices', static function (): void {
        printf(
            '<div class="notice notice-error"><p><strong>%s</strong> %s</p></div>',
            esc_html__('FFL Data Feed:', 'fflmonkey-data-feed-for-woocommerce'),
            esc_html__(
                'dependencies are not installed. Run "composer install" in the plugin directory.',
                'fflmonkey-data-feed-for-woocommerce'
            )
        );
    });

    return;
}

require_once $fflmonkey_feed_autoload;

Boot\Translations::register();

register_activation_hook(__FILE__, [Install\Schema::class, 'activate']);
register_deactivation_hook(__FILE__, [Plugin::class, 'deactivate']);

add_action('plugins_loaded', static function (): void {
    Plugin::instance()->boot();
}, 20);

// WooCommerce counts a plugin that declares nothing as incompatible with HPOS
// and with the Checkout block, and says so on the Plugins and Features
// screens of every store that has them on. Declared before WooCommerce
// initialises, as it requires. A promise: orders are read only through
// wc_get_order() and wc_get_orders() (OrderFulfillmentBox, SalesReport), never
// as posts, and the integration suite runs under both order storages. Nothing
// here touches checkout.
add_action('before_woocommerce_init', static function (): void {
    if (!class_exists(\Automattic\WooCommerce\Utilities\FeaturesUtil::class)) {
        return;
    }

    \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility(
        'custom_order_tables',
        __FILE__,
        true
    );
    \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility(
        'cart_checkout_blocks',
        __FILE__,
        true
    );
});
