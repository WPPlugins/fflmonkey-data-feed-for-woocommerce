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
 * This administrator's setup: the connect token and the step in hand, in a transient that lives as long as the backend's session.
 */
final class SetupSession {

    private const PREFIX = 'fflmonkey_feed_setup_';

    /**
     * @readonly
     *
     * @var int
     */
    private $userId;

    /**
     * The session of one administrator.
     *
     * @param int $userId The WordPress user whose session this is.
     */
    public function __construct(int $userId) {

        $this->userId = $userId;
    }

    /**
     * The session of the administrator signed in to WordPress.
     *
     * @return self The session keyed by the current user.
     */
    public static function forCurrentUser(): self {

        return new self(get_current_user_id());
    }

    /**
     * The live connect token.
     *
     * @return string The token, or '' when none is kept or it has run out.
     */
    public function token(): string {

        $state = $this->read();
        $token = $state['token'] ?? '';

        if (!is_string($token) || $token === '' || (int) ($state['expires_at'] ?? 0) <= time()) {
            return '';
        }

        return $token;
    }

    /**
     * Keep a fresh connect token, on the connect screen.
     *
     * @param string $token The connect token the handshake answered.
     * @param int $expiresAt Unix time the backend's session ends.
     *
     * @return void
     */
    public function start(string $token, int $expiresAt): void {

        $this->write(['token' => $token, 'expires_at' => $expiresAt, 'step' => []]);
    }

    /**
     * The step in hand.
     *
     * @return array<string,mixed> `screen` ('' for the connect screen, `plan`, `takeover` or `unreachable`) with that step's data.
     */
    public function step(): array {

        $step = $this->read()['step'] ?? [];

        return is_array($step) && isset($step['screen']) && is_string($step['screen'])
            ? $step
            : ['screen' => ''];
    }

    /**
     * Move to a step; nothing happens when no token is kept.
     *
     * @param string $screen `plan`, `takeover`, `unreachable`, or '' for the connect screen.
     * @param array<string,mixed> $data The step's data: `license_id`, `held_since`, `probe`, `outbound_ips`.
     *
     * @return void
     */
    public function goTo(string $screen, array $data = []): void {

        $state = $this->read();

        if (!isset($state['token'])) {
            return;
        }

        $state['step'] = array_merge($data, ['screen' => $screen]);
        $this->write($state);
    }

    /**
     * Forget the token and the step.
     *
     * @return void
     */
    public function forget(): void {

        delete_transient(self::PREFIX . $this->userId);
    }

    /**
     * The kept state.
     *
     * @return array<string,mixed> `token`, `expires_at` and `step`, or [] when nothing is kept.
     */
    private function read(): array {

        $state = get_transient(self::PREFIX . $this->userId);

        return is_array($state) ? $state : [];
    }

    /**
     * Keep the state until the backend's session ends, or forget it when that has passed.
     *
     * @param array<string,mixed> $state `token`, `expires_at` and `step`.
     *
     * @return void
     */
    private function write(array $state): void {

        $secondsLeft = (int) ($state['expires_at'] ?? 0) - time();

        if ($secondsLeft <= 0) {
            $this->forget();

            return;
        }

        set_transient(self::PREFIX . $this->userId, $state, $secondsLeft);
    }
}
