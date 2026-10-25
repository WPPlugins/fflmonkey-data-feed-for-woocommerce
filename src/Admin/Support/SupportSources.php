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

use Fflmonkey\Feed\Admin\SupportPage;
use Fflmonkey\Feed\Support\SupportClient;

/**
 * Every installed FFLMonkey plugin's support client, as the page finds them on the shared filter.
 */
final class SupportSources {

    /**
     * Every client on the filter, keyed by product; anything that is not a client is left out.
     *
     * @return array<string, object> The clients.
     */
    public static function all(): array {

        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.DynamicHooknameFound -- 'fflmonkey_support_sources', the same in both plugins.
        $sources = (array) apply_filters(SupportPage::SOURCES_FILTER, []);

        return array_filter(
            $sources,
            static function ($source): bool {

                return is_object($source) && method_exists($source, 'ready') && method_exists($source, 'awaitingYou');
            }
        );
    }

    /**
     * The clients whose store can call the backend.
     *
     * @return array<string, object> The clients.
     */
    public static function ready(): array {

        return array_filter(self::all(), static function (object $source): bool {

            return (bool) $source->ready();
        });
    }

    /**
     * Tickets across every plugin where FFL Monkey replied and it is the merchant's turn.
     *
     * @return int
     */
    public static function awaitingYou(): int {

        $total = 0;

        foreach (self::ready() as $source) {
            $total += (int) $source->awaitingYou();
        }

        return $total;
    }

    /**
     * The product whose client opens the screen.
     *
     * With a product named (a plugin's header button, an answer email's link), that product, or none when its plugin is
     * installed but not connected: another product's chat starts a new ticket on that product's licence (its form offers
     * the other only when one account holds both), so a merchant who asked about this one would file it there. With none
     * named, or one no installed plugin is for, the one with a reply waiting on the merchant, else this plugin's own when it
     * is connected, else the first connected one that can.
     *
     * @param string $product The product Support was opened for (`product=` on the page's address), or '' for none.
     *
     * @return string|null The product's key, or null when none may mount the screen.
     */
    public static function screenKey(string $product = ''): ?string {

        $mountable = self::mountable();

        if (self::installed($product) !== null) {
            return isset($mountable[$product]) ? $product : null;
        }

        $waiting = self::firstWaiting($mountable);

        if ($waiting !== null) {
            return $waiting;
        }

        if (isset($mountable[SupportClient::KEY])) {
            return SupportClient::KEY;
        }

        foreach (array_keys($mountable) as $key) {
            return (string) $key;
        }

        return null;
    }

    /**
     * The installed plugin's client for a product, connected or not.
     *
     * @param string $product The product key (`data_feed`, `ffl_checkout`).
     *
     * @return object|null The client, or null when no installed plugin is for that product.
     */
    public static function installed(string $product): ?object {

        if ($product === '') {
            return null;
        }

        return self::all()[$product] ?? null;
    }

    /**
     * A client's product name, for the page to say.
     *
     * @param object $source The client.
     * @param string $product Its product key, said when the client has no name.
     *
     * @return string The name.
     */
    public static function label(object $source, string $product): string {

        return method_exists($source, 'label') ? (string) $source->label() : $product;
    }

    /**
     * The connected clients that can mount the screen.
     *
     * @return array<string, object> The clients, keyed by product.
     */
    private static function mountable(): array {

        return array_filter(self::ready(), static function (object $source): bool {

            return method_exists($source, 'mount');
        });
    }

    /**
     * The first product with a reply waiting on the merchant, this plugin's own first.
     *
     * @param array<string, object> $mountable The clients that can mount the screen, keyed by product.
     *
     * @return string|null The product's key, or null when nothing waits on the merchant.
     */
    private static function firstWaiting(array $mountable): ?string {

        $ordered = isset($mountable[SupportClient::KEY]) ? [SupportClient::KEY => $mountable[SupportClient::KEY]] + $mountable : $mountable;

        foreach ($ordered as $key => $source) {
            if ((int) $source->awaitingYou() > 0) {
                return (string) $key;
            }
        }

        return null;
    }
}
