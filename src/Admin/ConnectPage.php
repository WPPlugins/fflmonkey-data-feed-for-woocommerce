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
use Fflmonkey\Feed\Admin\Views\VersionViews;
use Fflmonkey\Feed\Admin\Updates\UpdateDialogs;
use Fflmonkey\Feed\Admin\Views\ConnectPageViews;
use Fflmonkey\Feed\Admin\Connection\ActionHandler;
use Fflmonkey\Feed\Admin\Subscribe\SubscribeScreen;
use Fflmonkey\Feed\Admin\Subscribe\SubscribeActions;

use const Fflmonkey\Feed\VERSION;

/**
 * The Data Feed page: setup, the merchant's screens, or a refusal, chosen by what FFL Monkey answers.
 */
final class ConnectPage {

    public const SLUG       = 'fflmonkey-feed';
    public const ACTION_KEY = 'fflmonkey_feed_connection';

    /** The screens' background, the `--bg` of the backend's connect layout. */
    public const SCREEN_BG = '#faf8f4';

    /** Where the connection actions' notices land, outside the swappable panel. */
    public const NOTICE_ID = 'ffl-feed-notices';

    /** The open screen, in this page's own address. */
    public const ROUTE_PARAM = RequestedRoute::PARAM;

    /** The shape of a screen's route id; what it means is the backend's to decide. */
    public const ROUTE_PATTERN = RequestedRoute::PATTERN;

    public const ACTIONS_HANDLE  = ConnectPageAssets::ACTIONS_HANDLE;
    public const TEARDOWN_HANDLE = ConnectPageAssets::TEARDOWN_HANDLE;

    /** Above the checkout plugin's row (30), whichever plugin boots first. */
    private const MENU_POSITION = 20;

    /**
     * Hooks the page, its handlers, its assets and the screens into wp-admin.
     *
     * @return void
     */
    public function register(): void {

        add_action('admin_menu', [$this, 'addMenu'], 9);
        add_filter(SharedMenu::LANDINGS_FILTER, static function (array $slugs): array {

            $slugs[self::MENU_POSITION] = self::SLUG;

            return $slugs;
        });
        (new ConnectSetup())->register();
        (new SubscribeActions())->register();
        add_action('admin_post_' . self::ACTION_KEY, [$this, 'handleAction']);
        add_action('wp_ajax_' . self::ACTION_KEY, [$this, 'handleAjax']);
        add_action('admin_enqueue_scripts', [$this, 'enqueue']);
        (new NativePortal())->register();
        (new UpdateDialogs())->register();
        SupportPage::register(Plugin::instance()->settings());
    }

    /**
     * Enqueues the page's stylesheet and scripts, on this page only.
     *
     * @param string $hook The admin page hook WordPress is loading.
     *
     * @return void
     */
    public function enqueue(string $hook): void {

        (new ConnectPageAssets())->enqueue($hook);
    }

    /**
     * Adds the page under the shared FFLMonkey.com menu.
     *
     * @return void
     */
    public function addMenu(): void {

        add_submenu_page(
            SharedMenu::SLUG,
            'Data Feed',
            'Data Feed',
            'manage_woocommerce',
            self::SLUG,
            [$this, 'render'],
            self::MENU_POSITION
        );
    }

    /**
     * Draws the page for the state FFL Monkey reports.
     *
     * @return void
     */
    public function render(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        ConnectPageViews::open($this->requestedNotice());

        $latestVersion = null;
        $isTab         = (new SubscribeScreen())->renderTab();

        if (!$isTab) {
            $portal = Plugin::instance()->connection()->portal();
            $this->renderFace($portal);
            $latestVersion = isset($portal['latest_version']) ? (string) $portal['latest_version'] : null;
        }

        VersionViews::foot(VersionStatus::describe(VERSION, $latestVersion));
        ConnectPageViews::close();

        if (!$isTab) {
            (new UpdateDialogs())->render();
        }
    }

    /**
     * Runs a posted connection action and redirects back with its notice.
     *
     * @return void
     */
    public function handleAction(): void {

        (new ActionHandler())->handleAction();
    }

    /**
     * Runs a posted connection action and answers JSON, so the page does not reload.
     *
     * @return void
     */
    public function handleAjax(): void {

        (new ActionHandler())->handleAjax();
    }

    /**
     * Draws the face of the page that matches the backend's answer.
     *
     * @param array<string, mixed> $portal What Connection::portal() answered.
     *
     * @return void
     */
    private function renderFace(array $portal): void {

        switch ($portal['outcome']) {
            case 'connected':
                (new NativePortal())->render($portal, RequestedRoute::fromQuery());

                return;

            case 'not_connected':
                (new ConnectSetup())->render();

                return;

            case 'blocked':
                if (($portal['reason'] ?? '') === 'license_suspended' && (new SubscribeScreen())->render()) {
                    return;
                }

                (new BoundaryScreen())->renderBlocked($portal);

                return;

            default:
                (new BoundaryScreen())->renderUnreachable($portal, Plugin::instance()->settings());
        }
    }

    /**
     * Reads the notice this page's own redirect put in the URL a moment ago.
     *
     * @return string The notice, or an empty string.
     */
    private function requestedNotice(): string {

        // Read only, from a redirect this plugin issued; no action to protect.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $raw = isset($_GET['ffl_notice']) ? sanitize_text_field(wp_unslash($_GET['ffl_notice'])) : '';

        return $raw === '' ? '' : sanitize_text_field(rawurldecode($raw));
    }
}
