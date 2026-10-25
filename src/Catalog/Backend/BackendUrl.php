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

namespace Fflmonkey\Feed\Catalog\Backend;

use Fflmonkey\Feed\Support\Settings;

/**
 * The URL of a path under this licence on the catalog read API.
 */
final class BackendUrl {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Builds URLs for the configured backend and licence.
     *
     * @param Settings $settings Where the API base and the licence id come from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * `{api base}/license/{id}{path}`, with the query appended in the order given.
     *
     * @param string $path The path under the licence, with its leading slash.
     * @param array<string,string|int> $query Query parameters, in the order they are sent.
     *
     * @return string The absolute URL.
     */
    public function build(string $path, array $query = []): string {

        return sprintf(
            '%s/license/%s%s%s',
            $this->settings->apiBase(),
            rawurlencode($this->settings->licenseId()),
            $path,
            $query === [] ? '' : '?' . http_build_query($query)
        );
    }
}
