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

namespace Fflmonkey\Feed\Admin\Setup;

/**
 * What a setup form's handler tells the screen it redirects to, once: a refusal, what was typed (never a password), or that the session expired.
 */
final class SetupFlash {

    private const PREFIX = 'fflmonkey_feed_setup_flash_';

    /** Seconds the flash outlives the redirect it crosses. */
    private const LIFETIME_SECONDS = 600;

    /**
     * Keep a flash for this administrator's next page load.
     *
     * @param array{error?:string, errors?:list<string>, old?:array<string,string>, expired?:bool} $flash `error` (the sentence a screen shows), `errors` (the register form's list), `old` (what the form had typed in it, never a password), `expired` (draw the expired screen).
     *
     * @return void
     */
    public static function put(array $flash): void {

        set_transient(self::PREFIX . get_current_user_id(), $flash, self::LIFETIME_SECONDS);
    }

    /**
     * Keep one refusal sentence.
     *
     * @param string $message The sentence the next screen shows.
     *
     * @return void
     */
    public static function error(string $message): void {

        self::put(['error' => $message]);
    }

    /**
     * Have the next load draw the expired screen.
     *
     * @return void
     */
    public static function expired(): void {

        self::put(['expired' => true]);
    }

    /**
     * Read this administrator's flash and delete it.
     *
     * @return array{error:string, errors:list<string>, old:array<string,string>, expired:bool} The flash, typed, with '' and [] for what was not kept.
     */
    public static function take(): array {

        $transientKey = self::PREFIX . get_current_user_id();
        $flash        = get_transient($transientKey);

        if ($flash !== false) {
            delete_transient($transientKey);
        }

        $flash = is_array($flash) ? $flash : [];

        return [
            'error'   => isset($flash['error']) && is_string($flash['error']) ? $flash['error'] : '',
            'errors'  => isset($flash['errors']) && is_array($flash['errors']) ? array_values(array_map('strval', $flash['errors'])) : [],
            'old'     => isset($flash['old']) && is_array($flash['old']) ? array_map('strval', $flash['old']) : [],
            'expired' => !empty($flash['expired']),
        ];
    }
}
