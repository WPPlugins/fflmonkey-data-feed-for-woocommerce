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
use Fflmonkey\Feed\Connect\LandingFacts;
use Fflmonkey\Feed\Connect\SetupSession;

/**
 * Where a "Continue with" link goes: the provider's start on the backend, carrying this store's connect session.
 */
final class SocialStart {

    /**
     * The backend's start address for the provider the link names, with a live connect session's token.
     *
     * @param SetupRequest $request The link's query.
     *
     * @return string The address, or '' when the provider is not on offer or no session could be opened.
     */
    public function address(SetupRequest $request): string {

        $startUrl = self::startUrl($request->provider());

        if ($startUrl === '') {
            return '';
        }

        $call = SessionCall::run(static function (SetupApi $api): array {

            return $api->session();
        }, []);

        $token = SetupSession::forCurrentUser()->token();

        if ($call === null || !$call[1]['ok'] || $token === '') {
            return '';
        }

        return $startUrl . (strpos($startUrl, '?') === false ? '?' : '&') . 'connect=' . rawurlencode($token);
    }

    /**
     * The provider's start address from the landing facts, only when it is on this plugin's backend.
     *
     * @param string $provider The provider's key.
     *
     * @return string The address, '' when there is none.
     */
    private static function startUrl(string $provider): string {

        $connection = Plugin::instance()->connection();
        $origin     = $connection->backendOrigin() . '/';

        foreach ((new LandingFacts($connection))->get()['social'] as $entry) {
            if ($entry['name'] === $provider && strpos($entry['start_url'], $origin) === 0) {
                return $entry['start_url'];
            }
        }

        return '';
    }
}
