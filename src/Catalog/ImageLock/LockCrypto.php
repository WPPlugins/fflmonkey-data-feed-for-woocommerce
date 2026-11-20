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

use SodiumException;
use InvalidArgumentException;

/**
 * The image lock's cryptography: a one-time key per lock, each bundle encrypted under it, and the key sealed to the licence's public key.
 */
final class LockCrypto {

    public const VERSION = 1;

    /**
     * A new one-time key.
     *
     * @return string 32 random bytes.
     */
    public function newKey(): string {

        return sodium_crypto_secretbox_keygen();
    }

    /**
     * A new lock id.
     *
     * @return string 32 hexadecimal characters.
     */
    public function newLockId(): string {

        return bin2hex(random_bytes(16));
    }

    /**
     * Seals a one-time key so only the licence's server can open it.
     *
     * @param string $publicKey The licence's public key, base64.
     * @param string $licenceId The licence.
     * @param string $lockId The lock.
     * @param string $key The one-time key.
     *
     * @return string The sealed box, base64.
     *
     * @throws InvalidArgumentException When the public key is not one.
     */
    public function seal(string $publicKey, string $licenceId, string $lockId, string $key): string {

        $recipient = self::fromBase64($publicKey);

        if (!is_string($recipient) || strlen($recipient) !== SODIUM_CRYPTO_BOX_PUBLICKEYBYTES) {
            throw new InvalidArgumentException('The image lock public key is not a key.');
        }

        $payload = (string) json_encode(['v' => self::VERSION, 'licence_id' => $licenceId, 'lock_id' => $lockId, 'key' => self::toBase64($key)]);

        return self::toBase64(sodium_crypto_box_seal($payload, $recipient));
    }

    /**
     * Encrypts one bundle under the one-time key.
     *
     * @param string $key The one-time key.
     * @param string $plain The bundle.
     *
     * @return string The nonce and ciphertext, base64.
     */
    public function encrypt(string $key, string $plain): string {

        $nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);

        return self::toBase64($nonce . sodium_crypto_secretbox($plain, $nonce, $key));
    }

    /**
     * Decrypts one bundle with the one-time key.
     *
     * @param string $key The one-time key.
     * @param string $bundle The nonce and ciphertext, base64.
     *
     * @return string|null The bundle, or null when it does not open with this key.
     */
    public function decrypt(string $key, string $bundle): ?string {

        $raw = self::fromBase64($bundle);

        if (!is_string($raw) || strlen($raw) <= SODIUM_CRYPTO_SECRETBOX_NONCEBYTES || strlen($key) !== SODIUM_CRYPTO_SECRETBOX_KEYBYTES) {
            return null;
        }

        $plain = sodium_crypto_secretbox_open(substr($raw, SODIUM_CRYPTO_SECRETBOX_NONCEBYTES), substr($raw, 0, SODIUM_CRYPTO_SECRETBOX_NONCEBYTES), $key);

        return $plain === false ? null : $plain;
    }

    /**
     * Standard base64, as the backend reads it.
     *
     * @param string $binary The bytes.
     *
     * @return string The text.
     */
    public static function toBase64(string $binary): string {

        return sodium_bin2base64($binary, SODIUM_BASE64_VARIANT_ORIGINAL);
    }

    /**
     * Standard base64 read back.
     *
     * @param string $text The text.
     *
     * @return string|null The bytes, or null when it is not base64.
     */
    public static function fromBase64(string $text): ?string {

        if ($text === '') {
            return null;
        }

        try {
            return sodium_base642bin($text, SODIUM_BASE64_VARIANT_ORIGINAL);
        } catch (SodiumException $exception) {
            return null;
        }
    }
}
