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

/**
 * Which FFLMonkey plugins are installed and connected, and which the Support page offers to connect.
 */
final class InstallState {

    public const DATA_FEED = 'data_feed';

    public const FFL_CHECKOUT = 'ffl_checkout';

    /** The products in the order the page names them. */
    private const PRODUCTS = [self::DATA_FEED, self::FFL_CHECKOUT];

    /** Each product's own page under FFLMonkey.com, where it connects. */
    private const PAGE_SLUGS = [
        self::DATA_FEED    => 'fflmonkey-feed',
        self::FFL_CHECKOUT => 'fflmonkey-checkout',
    ];

    /**
     * @readonly
     *
     * @var list<string>
     */
    private $installed;

    /**
     * @readonly
     *
     * @var list<string>
     */
    private $connected;

    /**
     * Takes the product keys of the installed plugins and of the connected ones; other keys are ignored.
     *
     * @param array<int, string> $installed The installed plugins' product keys.
     * @param array<int, string> $connected The connected plugins' product keys.
     */
    public function __construct(array $installed, array $connected) {

        $this->installed = self::known($installed);
        $this->connected = self::known($connected);
    }

    /**
     * The products the page offers to connect: the installed ones not connected, else every installed one.
     *
     * @return list<string> Product keys, Data Feed first.
     */
    public function toConnect(): array {

        $unconnected = array_values(array_diff($this->installed, $this->connected));

        return $unconnected !== [] ? $unconnected : $this->installed;
    }

    /**
     * Whether a product's plugin is installed.
     *
     * @param string $product The product key.
     *
     * @return bool True when it is installed.
     */
    public function isInstalled(string $product): bool {

        return in_array($product, $this->installed, true);
    }

    /**
     * Whether both plugins are installed.
     *
     * @return bool True when Data Feed and FFL Checkout both are.
     */
    public function hasBothPlugins(): bool {

        return count($this->installed) === count(self::PRODUCTS);
    }

    /**
     * The admin page slug a product connects on.
     *
     * @param string $product The product key.
     *
     * @return string The slug, or '' for a product this page does not know.
     */
    public static function pageSlug(string $product): string {

        return self::PAGE_SLUGS[$product] ?? '';
    }

    /**
     * The known product keys among some keys, in the page's order and once each.
     *
     * @param array<int|string, mixed> $keys The keys.
     *
     * @return list<string> The known ones.
     */
    private static function known(array $keys): array {

        return array_values(array_intersect(self::PRODUCTS, array_map('strval', $keys)));
    }
}
