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

namespace Fflmonkey\Feed\Admin\Support;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Admin\SupportPage;
use Fflmonkey\Feed\Support\SupportClient;
use Fflmonkey\Feed\Admin\Views\UnconnectedSupportViews;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * The Support page of a store that cannot open tickets: our address, Connect for each plugin not connected, and the answers.
 */
final class UnconnectedSupport {

    public const SCRIPT_HANDLE = 'fflmonkey-support-faq';

    private const SCRIPT = 'assets/js/support-faq.js';

    /** The menu row each product connects from. */
    private const ROWS = [
        InstallState::DATA_FEED    => 'Data Feed',
        InstallState::FFL_CHECKOUT => 'Checkout',
    ];

    /**
     * Prints the screen.
     *
     * @param string $product The product Support was opened for (`product=` on the page's address), or '' for none.
     *
     * @return void
     */
    public static function render(string $product): void {

        // A product named and installed but not connected: its own address, never another product's chat.
        $requested = SupportSources::installed($product);
        $label     = $requested !== null ? SupportSources::label($requested, $product) : '';
        $state     = self::state();
        $account   = Plugin::instance()->connection()->backendOrigin() . '/dashboard';

        self::enqueueScript();
        UnconnectedSupportViews::screen(SupportPage::mailto($label), self::connectLinks($state), [
            'state'   => $state,
            'rows'    => self::connectRows($state),
            'billing' => $account . '/billing',
            'support' => $account . '/support',
        ]);
    }

    /**
     * Which plugins are installed and connected, from the clients on the shared filter; this plugin always counts.
     *
     * @return InstallState The state.
     */
    private static function state(): InstallState {

        return new InstallState(
            array_merge([SupportClient::KEY], array_keys(SupportSources::all())),
            array_keys(SupportSources::ready())
        );
    }

    /**
     * Each plugin the screen offers to connect: its name and its setup page.
     *
     * @param InstallState $state Which plugins are installed and connected.
     *
     * @return array<int, array{name: string, url: string}> The links, Data Feed first.
     */
    private static function connectLinks(InstallState $state): array {

        $sources = SupportSources::all();
        $links   = [];

        foreach ($state->toConnect() as $key) {
            $links[] = [
                'name' => isset($sources[$key]) ? SupportSources::label($sources[$key], $key) : $key,
                'url'  => admin_url('admin.php?page=' . InstallState::pageSlug($key)),
            ];
        }

        return $links;
    }

    /**
     * The menu rows of the plugins to connect, such as "Data Feed or Checkout".
     *
     * @param InstallState $state Which plugins are installed and connected.
     *
     * @return string The rows.
     */
    private static function connectRows(InstallState $state): string {

        $rows = array_map(static function (string $key): string {

            return self::ROWS[$key] ?? $key;
        }, $state->toConnect());

        if (count($rows) < 2) {
            return (string) ($rows[0] ?? '');
        }

        return sprintf(
            /* translators: 1: a menu row's name, such as Data Feed. 2: another row's name, such as Checkout. */
            __('%1$s or %2$s', 'fflmonkey-data-feed-for-woocommerce'),
            $rows[0],
            $rows[1]
        );
    }

    /**
     * Enqueues the script that opens the answers, in the footer.
     *
     * @return void
     */
    private static function enqueueScript(): void {

        $path = plugin_dir_path(PLUGIN_FILE) . self::SCRIPT;

        if (!is_readable($path)) {
            return;
        }

        wp_enqueue_script(self::SCRIPT_HANDLE, plugins_url(self::SCRIPT, PLUGIN_FILE), [], (string) filemtime($path), true);
    }
}
