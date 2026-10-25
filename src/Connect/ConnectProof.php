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

namespace Fflmonkey\Feed\Connect;

/**
 * The answer that proves this WordPress is the install that opened a connect session: an HMAC of the backend's challenge, keyed with the install nonce.
 */
final class ConnectProof {

    public const MESSAGE_PREFIX = 'fflmonkey-connect-proof:';

    /** The shape of a challenge the backend sends. */
    private const CHALLENGE_PATTERN = '/^[A-Za-z0-9]{32,128}$/';

    /**
     * Signs a challenge with the install nonce.
     *
     * @param string $challenge The backend's challenge.
     * @param string $installNonce This install's nonce.
     *
     * @return string|null The proof, or null when there is no nonce yet or the challenge is not one the backend would send.
     */
    public static function answer(string $challenge, string $installNonce): ?string {

        if ($installNonce === '' || preg_match(self::CHALLENGE_PATTERN, $challenge) !== 1) {
            return null;
        }

        return hash_hmac('sha256', self::MESSAGE_PREFIX . $challenge, $installNonce);
    }
}
