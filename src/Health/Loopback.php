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

namespace Fflmonkey\Feed\Health;

use WP_Error;

/**
 * Whether this website reaches its own `wp-cron.php` and REST API: the status, the time taken and the error of each request.
 */
final class Loopback {

    /** The most seconds each request waits. */
    public const TIMEOUT = 3;

    /**
     * Both requests: a POST with a body to `wp-cron.php`, which it answers before running any task, and a HEAD of the
     * REST namespace, which `ALTERNATE_WP_CRON` does not redirect.
     *
     * @param string $restRoute The REST namespace requested, such as `fflmonkey/v1`.
     * @param LineScrubber $scrubber Scrubs each error.
     *
     * @return array{cron:array{status:int|null,ms:int,error:string|null},rest:array{status:int|null,ms:int,error:string|null}} The results.
     */
    public static function check(string $restRoute, LineScrubber $scrubber): array {

        return [
            'cron' => self::probe('POST', site_url('wp-cron.php'), $scrubber),
            'rest' => self::probe('HEAD', rest_url($restRoute), $scrubber),
        ];
    }

    /**
     * What one request answered: its status, or no status and the error, and the milliseconds it took. Pure but for `WP_Error`.
     *
     * @param array<string,mixed>|WP_Error $response What `wp_remote_request()` returned.
     * @param int $milliseconds How long it took.
     * @param LineScrubber $scrubber Scrubs the error.
     *
     * @return array{status:int|null,ms:int,error:string|null} The result.
     */
    public static function result($response, int $milliseconds, LineScrubber $scrubber): array {

        if ($response instanceof WP_Error) {
            return ['status' => null, 'ms' => $milliseconds, 'error' => $scrubber->scrub($response->get_error_message())];
        }

        $code = $response['response']['code'] ?? null;

        return ['status' => is_numeric($code) ? (int) $code : null, 'ms' => $milliseconds, 'error' => null];
    }

    /**
     * One request to this website, never following a redirect, so a POST is never turned into a GET that would run WP-Cron.
     *
     * @param string $method `POST` or `HEAD`.
     * @param string $url The address.
     * @param LineScrubber $scrubber Scrubs the error.
     *
     * @return array{status:int|null,ms:int,error:string|null} The result.
     */
    private static function probe(string $method, string $url, LineScrubber $scrubber): array {

        $arguments = [
            'method'      => $method,
            'timeout'     => self::TIMEOUT,
            'redirection' => 0,
            'sslverify'   => (bool) apply_filters('https_local_ssl_verify', false),
            'headers'     => ['Cache-Control' => 'no-cache'],
        ];

        if ($method === 'POST') {
            $arguments['body'] = ['fflmonkey_health' => '1'];
        }

        $started  = microtime(true);
        $response = wp_remote_request($url, $arguments);

        return self::result($response, (int) round((microtime(true) - $started) * 1000), $scrubber);
    }
}
