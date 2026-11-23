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

use Fflmonkey\Feed\Admin\Updates\UpdateDialogs;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The Data Feed page's stylesheet and scripts, enqueued on that page only.
 */
final class ConnectPageAssets {

    public const ACTIONS_HANDLE  = 'fflmonkey-feed-actions';
    public const TEARDOWN_HANDLE = 'fflmonkey-feed-teardown';

    /** Added to `<body>` on this page only; the stylesheet's scope keys on it. */
    private const BODY_CLASS = 'ffl-feed-screen';

    private const STYLESHEET      = 'assets/css/admin.css';
    private const ACTIONS_SCRIPT  = 'assets/js/connection-actions.js';
    private const TEARDOWN_SCRIPT = 'assets/js/teardown-dialog.js';
    private const CONFIRM_SCRIPT  = 'assets/js/confirm-submit.js';

    /**
     * Enqueues the page's stylesheet, body class, scripts and update dialog when the hook is this page's.
     *
     * @param string $hook The admin page hook WordPress is loading.
     *
     * @return void
     */
    public function enqueue(string $hook): void {

        if (!str_ends_with($hook, ConnectPage::SLUG)) {
            return;
        }

        $this->enqueueScripts();
        (new UpdateDialogs())->enqueue();

        if (!$this->enqueueStylesheet()) {
            ConnectSetup::enqueue();

            return;
        }

        add_filter(
            'admin_body_class',
            static function (string $classes): string {

                return $classes . ' ' . self::BODY_CLASS . ' ';
            }
        );

        ConnectSetup::enqueue();
    }

    /**
     * Enqueues the page's stylesheet when the file ships.
     *
     * @return bool Whether the stylesheet was enqueued.
     */
    private function enqueueStylesheet(): bool {

        $path = plugin_dir_path(PLUGIN_FILE) . self::STYLESHEET;

        if (!is_readable($path)) {
            return false;
        }

        wp_enqueue_style(
            'fflmonkey-feed-admin',
            plugins_url(self::STYLESHEET, PLUGIN_FILE),
            [],
            (string) filemtime($path)
        );

        return true;
    }

    /**
     * Enqueues the connection forms' script with its settings, then the teardown dialog's and the one that asks before Disconnect.
     *
     * @return void
     */
    private function enqueueScripts(): void {

        $path = plugin_dir_path(PLUGIN_FILE) . self::ACTIONS_SCRIPT;

        if (!is_readable($path)) {
            return;
        }

        wp_enqueue_script(
            self::ACTIONS_HANDLE,
            plugins_url(self::ACTIONS_SCRIPT, PLUGIN_FILE),
            ['wp-a11y'],
            (string) filemtime($path),
            true
        );

        wp_localize_script(self::ACTIONS_HANDLE, 'fflmonkeyFeedActions', $this->actionsSettings());

        $this->enqueueTeardownScript();
        $this->enqueueConfirmScript();
    }

    /**
     * Enqueues the script that asks before Disconnect posts.
     *
     * @return void
     */
    private function enqueueConfirmScript(): void {

        $path = plugin_dir_path(PLUGIN_FILE) . self::CONFIRM_SCRIPT;

        if (!is_readable($path)) {
            return;
        }

        wp_enqueue_script('fflmonkey-feed-confirm', plugins_url(self::CONFIRM_SCRIPT, PLUGIN_FILE), DialogMotion::dependency(), (string) filemtime($path), true);
    }

    /**
     * Enqueues the teardown dialog's script, after the actions script it calls into.
     *
     * @return void
     */
    private function enqueueTeardownScript(): void {

        $path = plugin_dir_path(PLUGIN_FILE) . self::TEARDOWN_SCRIPT;

        if (!is_readable($path)) {
            return;
        }

        wp_enqueue_script(
            self::TEARDOWN_HANDLE,
            plugins_url(self::TEARDOWN_SCRIPT, PLUGIN_FILE),
            array_merge([self::ACTIONS_HANDLE], DialogMotion::dependency()),
            (string) filemtime($path),
            true
        );
    }

    /**
     * The settings the connection forms' script reads as `fflmonkeyFeedActions`.
     *
     * @return array<string, string> The endpoint, the action, the panel and notice ids, and the translated labels.
     */
    private function actionsSettings(): array {

        return [
            'ajaxUrl'       => admin_url('admin-ajax.php'),
            'actionName'    => ConnectPage::ACTION_KEY,
            'panelId'       => OfflineFallback::PANEL_ID,
            'noticeId'      => ConnectPage::NOTICE_ID,
            'failedMessage' => __('That did not go through. Nothing was changed. Check your connection and try again.', 'fflmonkey-data-feed-for-woocommerce'),
            'busyLabel'     => __('Working…', 'fflmonkey-data-feed-for-woocommerce'),
            'gatedHint'     => __('Type REMOVE in the box above to enable this.', 'fflmonkey-data-feed-for-woocommerce'),
        ];
    }
}
