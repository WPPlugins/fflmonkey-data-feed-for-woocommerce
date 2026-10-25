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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\SupportClient;
use Fflmonkey\Feed\Admin\Support\SupportSources;
use Fflmonkey\Feed\Admin\Views\SupportPageViews;
use Fflmonkey\Feed\Admin\Support\UnconnectedSupport;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * FFLMonkey.com → Support: one page for both plugins, owned by whichever registers first, mounting the Support screen.
 */
final class SupportPage {

    public const SLUG = 'fflmonkey-support';

    public const SOURCES_FILTER = 'fflmonkey_support_sources';

    /** The address the website publishes (`marketing/website` SITE_EMAIL). */
    public const SUPPORT_EMAIL = 'support@fflmonkey.com';

    private const OWNER = 'fflmonkey_support_page_owner';

    /** Added to `<body>` on this page, for the stylesheet's scope. */
    private const BODY_CLASS = 'ffl-feed-screen';

    /**
     * Adds this plugin's client to the shared filter, and the page and menu row when no plugin has yet this request.
     *
     * @param Settings $settings This store's settings.
     *
     * @return void
     */
    public static function register(Settings $settings): void {

        $client = new SupportClient($settings);

        add_filter(self::SOURCES_FILTER, static function (array $sources) use ($client): array {

            $sources[$client->key()] = $client;

            return $sources;
        });

        if (isset($GLOBALS[self::OWNER])) {
            return;
        }

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- the key is 'fflmonkey_support_page_owner', the same in both plugins.
        $GLOBALS[self::OWNER] = self::class;

        $page = new self();
        add_action('admin_menu', [$page, 'addMenu'], 20);
        add_action('admin_enqueue_scripts', [$page, 'enqueue']);
    }

    /**
     * Every FFLMonkey plugin's client, keyed by product.
     *
     * @return array<string, object>
     */
    public static function sources(): array {

        return SupportSources::all();
    }

    /**
     * Tickets across every plugin where FFL Monkey replied and it is the merchant's turn.
     *
     * @return int
     */
    public static function awaitingYou(): int {

        return SupportSources::awaitingYou();
    }

    /**
     * This page's URL.
     *
     * @param array<string, string|int> $args Query arguments to carry.
     *
     * @return string
     */
    public static function url(array $args = []): string {

        return add_query_arg(array_map('rawurlencode', array_map('strval', $args)), admin_url('admin.php?page=' . self::SLUG));
    }

    /**
     * The Support button for a plugin screen's header, with the count the sidebar entry carries.
     *
     * It names this plugin's product (`product=data_feed`), so Support opens on this plugin's licence. The sidebar entry
     * cannot know which plugin the merchant came from, so it names none.
     *
     * @return string The button's markup.
     */
    public static function button(): string {

        return SupportPageViews::button(self::url(['product' => SupportClient::KEY]), self::awaitingYou());
    }

    /**
     * Adds the Support row under the shared menu.
     *
     * @return void
     */
    public function addMenu(): void {

        add_submenu_page(
            SharedMenu::SLUG,
            esc_html__('Support', 'fflmonkey-data-feed-for-woocommerce'),
            SupportPageViews::menuTitle(self::awaitingYou()),
            'manage_woocommerce',
            self::SLUG,
            [$this, 'render'],
            90
        );
    }

    /**
     * Enqueues the admin stylesheet on this page and scopes it with a body class.
     *
     * @param string $hook The screen's hook suffix.
     *
     * @return void
     */
    public function enqueue(string $hook): void {

        if (!str_ends_with($hook, self::SLUG)) {
            return;
        }

        $relative = 'assets/css/admin.css';
        $path     = plugin_dir_path(PLUGIN_FILE) . $relative;

        if (!is_readable($path)) {
            return;
        }

        wp_enqueue_style('fflmonkey-support', plugins_url($relative, PLUGIN_FILE), [], (string) filemtime($path));

        add_filter(
            'admin_body_class',
            static function (string $classes): string {

                return $classes . ' ' . self::BODY_CLASS . ' ';
            }
        );
    }

    /**
     * Prints the page: the frame, then the Support screen through the client for the product the address names (or the
     * first that can open it when it names none), or the screen of a store that cannot open tickets.
     *
     * @return void
     */
    public function render(): void {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        // Routing values read to decide what to show; they perform no action.
        // phpcs:disable WordPress.Security.NonceVerification.Recommended
        $tab     = isset($_GET['ffl_tab']) ? sanitize_text_field(wp_unslash($_GET['ffl_tab'])) : '';
        $ticket  = isset($_GET['ticket']) ? sanitize_text_field(wp_unslash($_GET['ticket'])) : '';
        $product = isset($_GET['product']) ? sanitize_key(wp_unslash($_GET['product'])) : '';
        // phpcs:enable

        SupportPageViews::open();

        $shown = SupportSources::screenKey($product);

        if ($shown !== null) {
            self::mountChat($shown, $tab, $ticket);
            SupportPageViews::close();

            return;
        }

        UnconnectedSupport::render($product);
        SupportPageViews::close();
    }

    /**
     * Prints a product's chat.
     *
     * @param string $shown The key of the product whose chat opens.
     * @param string $tab The `ffl_tab` query value.
     * @param string $ticket The `ticket` query value.
     *
     * @return void
     */
    private static function mountChat(string $shown, string $tab, string $ticket): void {

        SupportSources::all()[$shown]->mount($tab, $ticket);
    }

    /**
     * The email fallback: our address, with the store's facts in the body. rawurlencode, not urlencode: a mail client reads `+` as a plus.
     *
     * @param string $product The product the email is about, named in the subject, or '' for none.
     *
     * @return string The `mailto:` link.
     */
    public static function mailto(string $product = ''): string {

        $host = (string) wp_parse_url(home_url(), PHP_URL_HOST);

        $body = implode("\r\n", [
            '',
            '',
            '---',
            'Store: ' . home_url(),
            'WordPress ' . get_bloginfo('version') . (defined('WC_VERSION') ? ', WooCommerce ' . WC_VERSION : ''),
        ]);

        return 'mailto:' . self::SUPPORT_EMAIL
            . '?subject=' . rawurlencode(($product !== '' ? $product . ' support: ' : 'Support: ') . $host)
            . '&body=' . rawurlencode($body);
    }
}
