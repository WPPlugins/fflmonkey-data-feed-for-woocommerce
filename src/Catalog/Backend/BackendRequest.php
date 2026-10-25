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

use WP_Error;
use Fflmonkey\Feed\Support\Settings;

/**
 * One request to the catalog read API, bearer-authenticated, never following a redirect.
 */
final class BackendRequest {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Sends requests with this store's API token.
     *
     * @param Settings $settings Where the API token comes from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * GET a URL.
     *
     * @param string $url The absolute URL.
     * @param int $timeoutSeconds How long to wait for the answer.
     *
     * @return array<string,mixed>|WP_Error The `wp_remote_get()` result.
     */
    public function get(string $url, int $timeoutSeconds) {

        return wp_remote_get($url, [
            'timeout'     => $timeoutSeconds,
            'redirection' => 0,
            'headers'     => $this->readHeaders(),
        ]);
    }

    /**
     * POST a JSON body to a URL.
     *
     * @param string $url The absolute URL.
     * @param array<string,mixed> $payload The JSON body.
     * @param int $timeoutSeconds How long to wait for the answer.
     *
     * @return array<string,mixed>|WP_Error The `wp_remote_post()` result.
     */
    public function post(string $url, array $payload, int $timeoutSeconds) {

        return wp_remote_post($url, [
            'timeout'     => $timeoutSeconds,
            'redirection' => 0,
            'headers'     => $this->writeHeaders(),
            'body'        => (string) wp_json_encode($payload),
        ]);
    }

    /**
     * PUT a JSON body to a URL.
     *
     * @param string $url The absolute URL.
     * @param array<string,mixed> $payload The JSON body.
     * @param int $timeoutSeconds How long to wait for the answer.
     *
     * @return array<string,mixed>|WP_Error The `wp_remote_request()` result.
     */
    public function put(string $url, array $payload, int $timeoutSeconds) {

        return wp_remote_request($url, [
            'method'      => 'PUT',
            'timeout'     => $timeoutSeconds,
            'redirection' => 0,
            'headers'     => $this->writeHeaders(),
            'body'        => (string) wp_json_encode($payload),
        ]);
    }

    /**
     * The headers of a request that reads.
     *
     * @return array<string,string> Authorization and Accept.
     */
    private function readHeaders(): array {

        return [
            'Authorization' => 'Bearer ' . $this->settings->apiToken(),
            'Accept'        => 'application/json',
        ];
    }

    /**
     * The headers of a request that sends a JSON body.
     *
     * @return array<string,string> Authorization, Accept and Content-Type.
     */
    private function writeHeaders(): array {

        return $this->readHeaders() + ['Content-Type' => 'application/json'];
    }
}
