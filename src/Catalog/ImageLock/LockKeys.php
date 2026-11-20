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
 * The licence's image lock public key, as the latest heartbeat brought it.
 */
final class LockKeys {

    public const OPTION = 'fflmonkey_feed_image_lock_key';

    /**
     * Keeps the heartbeat's `image_lock`, when it is a key.
     *
     * @param mixed $imageLock The answer's `image_lock`.
     *
     * @return void
     */
    public function remember($imageLock): void {

        if (!is_array($imageLock) || !is_string($imageLock['key_id'] ?? null) || $imageLock['key_id'] === '' || !is_string($imageLock['public_key'] ?? null)) {
            return;
        }

        $publicKey = LockCrypto::fromBase64($imageLock['public_key']);

        if (!is_string($publicKey) || strlen($publicKey) !== SODIUM_CRYPTO_BOX_PUBLICKEYBYTES) {
            return;
        }

        update_option(self::OPTION, ['key_id' => $imageLock['key_id'], 'public_key' => $imageLock['public_key']], false);
    }

    /**
     * The key, if a heartbeat brought one.
     *
     * @return array{key_id:string,public_key:string}|null The key's id and its public half, base64.
     */
    public function current(): ?array {

        $key = get_option(self::OPTION, null);

        return is_array($key) && is_string($key['key_id'] ?? null) && is_string($key['public_key'] ?? null)
            ? ['key_id' => $key['key_id'], 'public_key' => $key['public_key']]
            : null;
    }
}
