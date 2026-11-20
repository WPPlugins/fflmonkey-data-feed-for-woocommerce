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

namespace Fflmonkey\Feed\Catalog\ImageLock;

/**
 * What the backend's answer to an unseal means: the key, not now, or refused for good.
 */
final class UnsealAnswer {

    public const OPENED  = 'opened';
    public const NOT_NOW = 'not_now';
    public const REFUSED = 'refused';

    /**
     * Reads an answer.
     *
     * @param int $status The HTTP status, 0 when there was no answer.
     * @param string $body The answer's body.
     *
     * @return array{outcome:string,lock_id:string,key:string,error:string} The outcome, with the raw key when opened.
     */
    public static function read(int $status, string $body): array {

        $decoded = json_decode($body, true);
        $decoded = is_array($decoded) ? $decoded : [];
        $key     = is_string($decoded['key'] ?? null) ? LockCrypto::fromBase64($decoded['key']) : null;

        if ($status === 200 && is_string($key) && strlen($key) === SODIUM_CRYPTO_SECRETBOX_KEYBYTES) {
            return ['outcome' => self::OPENED, 'lock_id' => is_string($decoded['lock_id'] ?? null) ? $decoded['lock_id'] : '', 'key' => $key, 'error' => ''];
        }

        $error = is_string($decoded['error'] ?? null) ? $decoded['error'] : 'http_' . $status;

        if ($status === 422 && array_key_exists('retry', $decoded) && $decoded['retry'] === false) {
            return ['outcome' => self::REFUSED, 'lock_id' => '', 'key' => '', 'error' => $error];
        }

        return ['outcome' => self::NOT_NOW, 'lock_id' => '', 'key' => '', 'error' => $error];
    }
}
