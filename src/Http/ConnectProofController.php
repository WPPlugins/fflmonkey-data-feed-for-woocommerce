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

namespace Fflmonkey\Feed\Http;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\RefusalLog;
use Fflmonkey\Feed\Connect\ConnectProof;

/**
 * `GET /wp-json/fflmonkey/v1/connect-proof/data_feed?challenge=`: how this store proves to FFL Monkey that it runs its own domain.
 */
final class ConnectProofController {

    public const NAMESPACE = 'fflmonkey/v1';
    public const ROUTE     = '/connect-proof/data_feed';

    /**
     * Registers the route. Public by design: the backend has no WordPress login and the answer is safe to give anyone.
     *
     * @return void
     */
    public function registerRoutes(): void {

        register_rest_route(self::NAMESPACE, self::ROUTE, [
            'methods'             => 'GET',
            'callback'            => [$this, 'handle'],
            'permission_callback' => '__return_true',
            'args'                => [
                'challenge' => [
                    'required'          => true,
                    'type'              => 'string',
                    'sanitize_callback' => 'sanitize_text_field',
                ],
            ],
        ]);
    }

    /**
     * Answers the challenge with this install's proof. The nonce is read, never minted, so a request from outside cannot create the secret it asks about.
     *
     * @param WP_REST_Request $request The request, carrying `challenge`.
     *
     * @return WP_REST_Response|WP_Error The proof, or a 404 when this install has no answer.
     */
    public function handle(WP_REST_Request $request) {

        $nonce = get_option(Settings::OPTION_INSTALL_NONCE, '');
        $proof = ConnectProof::answer((string) $request->get_param('challenge'), is_string($nonce) ? $nonce : '');

        if ($proof === null) {
            RefusalLog::record('Connect proof request', 404, 'fflmonkey_no_proof', 'This install has no answer for that challenge.');

            return new WP_Error('fflmonkey_no_proof', 'This install has no answer for that challenge.', ['status' => 404]);
        }

        $response = new WP_REST_Response(['proof' => $proof], 200);

        // Each challenge is new; a page cache serving one answer to the next would fail a genuine store.
        $response->header('Cache-Control', 'no-store');

        return $response;
    }
}
