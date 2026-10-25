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

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\SetupApi;
use Fflmonkey\Feed\Connect\SetupSession;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * A setup API call made in this administrator's connect session, opening one when there is none.
 */
final class SessionCall {

    /**
     * Run a setup API call in a connect session: opened first when there is none, and once more on a
     * fresh one when the kept session has just expired.
     *
     * @param callable(SetupApi):array<string,mixed> $call The setup API call to run.
     * @param array<string,string> $old What was typed, flashed back when no session could be opened.
     *
     * @return array{0:SetupApi, 1:array<string,mixed>}|null The API used and its answer; null when no session could be opened.
     */
    public static function run(callable $call, array $old): ?array {

        $session    = SetupSession::forCurrentUser();
        $connection = Plugin::instance()->connection();

        for ($attempt = 0; $attempt < 2; $attempt++) {
            $token = $session->token();

            if ($token === '') {
                $opened = $connection->openHandshake();

                if (!$opened['ok']) {
                    SetupFlash::put(['error' => ErrorReference::appendTo((string) ($opened['error'] ?? ''), (string) ($opened['reference'] ?? '')), 'old' => $old]);

                    return null;
                }

                $token = (string) $opened['token'];
                $session->start($token, (int) $opened['expires_at']);
            }

            $api      = new SetupApi($connection, $token);
            $response = $call($api);

            if ($response['status'] !== 410 || $attempt > 0) {
                return [$api, $response];
            }

            $session->forget();
        }

        return null;
    }
}
