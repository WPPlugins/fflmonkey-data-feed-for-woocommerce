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

use WP_Post;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Admin\Views\ProductBoxViews;
use Fflmonkey\Feed\Admin\ProductBoxes\SourcesAjax;
use Fflmonkey\Feed\Admin\ProductBoxes\SourcesPanel;
use Fflmonkey\Feed\Admin\ProductBoxes\SyncIdentity;
use Fflmonkey\Feed\Admin\ProductBoxes\RecentLogLines;
use Fflmonkey\Feed\Admin\ProductBoxes\History\HistoryAjax;
use Fflmonkey\Feed\Admin\ProductBoxes\History\HistoryPanel;

use const Fflmonkey\Feed\VERSION;
use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * FFL Monkey's tabs in Product data on a synced product's edit screen: Distributors, details and log.
 */
final class ProductMetaBoxes {

    public const SOURCE = PluginLog::SOURCE;

    private const HANDLE = 'fflmonkey-feed-product-box';

    private const SCRIPT = 'assets/js/product-box.js';

    private const STYLESHEET = 'assets/css/product-box.css';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the tabs.
     *
     * @param Settings $settings Whether, and how, the store can ask the backend for the distributors.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * Hooks the tabs, their panels, their assets and their two admin-ajax actions into the product edit screen.
     *
     * @return void
     */
    public function register(): void {

        add_filter('woocommerce_product_data_tabs', [$this, 'addTabs']);
        add_action('woocommerce_product_data_panels', [$this, 'renderPanels']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
        (new SourcesAjax($this->settings))->register();
        (new HistoryAjax($this->settings))->register();
    }

    /**
     * Adds the tabs to a synced product's Product data, for a user who may manage the store.
     *
     * @param mixed $tabs The tabs WooCommerce is about to draw.
     *
     * @return mixed The tabs.
     */
    public function addTabs($tabs) {

        $post = get_post();

        if (!is_array($tabs) || !$post instanceof WP_Post || !self::isShown($post->ID)) {
            return $tabs;
        }

        $tabs['fflmonkey_distributors'] = [
            'label'    => __('Distributors', 'fflmonkey-data-feed-for-woocommerce'),
            'target'   => 'fflmonkey-product-distributors',
            'class'    => [],
            'priority' => 71,
        ];
        $tabs['fflmonkey_details'] = [
            'label'    => __('FFL Monkey details', 'fflmonkey-data-feed-for-woocommerce'),
            'target'   => 'fflmonkey-product-details',
            'class'    => [],
            'priority' => 72,
        ];
        $tabs['fflmonkey_log'] = [
            'label'    => __('FFL Monkey log', 'fflmonkey-data-feed-for-woocommerce'),
            'target'   => 'fflmonkey-product-log',
            'class'    => [],
            'priority' => 73,
        ];

        return $tabs;
    }

    /**
     * Prints the tabs' panels inside Product data, on a product that has the tabs.
     *
     * @return void
     */
    public function renderPanels(): void {

        $post = get_post();

        if (!$post instanceof WP_Post || !self::isShown($post->ID)) {
            return;
        }

        $this->render($post);
    }

    /**
     * Loads the tabs' stylesheet and script on the edit screen of a synced product.
     *
     * @return void
     */
    public function enqueue(): void {

        $screen = function_exists('get_current_screen') ? get_current_screen() : null;
        $post   = get_post();

        if ($screen === null || $screen->id !== 'product' || !$post instanceof WP_Post || !self::isShown($post->ID)) {
            return;
        }

        wp_enqueue_style(self::HANDLE, plugins_url(self::STYLESHEET, PLUGIN_FILE), [], self::version(self::STYLESHEET));
        wp_enqueue_script(self::HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), [], self::version(self::SCRIPT), true);
        wp_localize_script(self::HANDLE, 'fflmonkeyFeedProductBox', [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'sources' => [
                'action'     => SourcesAjax::AJAX_ACTION,
                'nonce'      => wp_create_nonce(SourcesAjax::AJAX_ACTION),
                'failedText' => __('FFL Monkey did not answer, so this is what the store saved.', 'fflmonkey-data-feed-for-woocommerce'),
            ],
            'history' => [
                'action'      => HistoryAjax::AJAX_ACTION,
                'nonce'       => wp_create_nonce(HistoryAjax::AJAX_ACTION),
                'failedText'  => __('Could not load the log. FFL Monkey did not answer.', 'fflmonkey-data-feed-for-woocommerce'),
                'loadingText' => __('Loading…', 'fflmonkey-data-feed-for-woocommerce'),
            ],
        ]);
    }

    /**
     * Prints the panels, which never wait for the backend.
     *
     * @param WP_Post $post The product.
     *
     * @return void
     */
    public function render(WP_Post $post): void {

        $canonicalId = (string) get_post_meta($post->ID, '_fflmonkey_canonical_id', true);

        ProductBoxViews::panels(
            (new SourcesPanel($this->settings))->initial($post->ID, $canonicalId),
            SyncIdentity::rowsFor($post->ID),
            (new HistoryPanel($this->settings))->initial($post->ID, $canonicalId),
            (new RecentLogLines())->forProduct($canonicalId)
        );
    }

    /**
     * Whether the product gets the tabs: one of FFL Monkey's, for a user who may read supplier cost prices.
     *
     * @param int $postId The product's post id.
     *
     * @return bool True when the tabs are shown.
     */
    private static function isShown(int $postId): bool {

        if (!current_user_can('manage_woocommerce')) {
            return false;
        }

        return (string) get_post_meta($postId, '_fflmonkey_canonical_id', true) !== '';
    }

    /**
     * An asset's version: its modification time, so a changed file is fetched again.
     *
     * @param string $relative The asset's path inside the plugin.
     *
     * @return string The version.
     */
    private static function version(string $relative): string {

        $path = plugin_dir_path(PLUGIN_FILE) . $relative;

        return file_exists($path) ? (string) filemtime($path) : VERSION;
    }
}
