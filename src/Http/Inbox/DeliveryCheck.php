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

namespace Fflmonkey\Feed\Http\Inbox;

use WP_Error;
use WP_REST_Request;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\Signature;
use Fflmonkey\Feed\Support\RefusalLog;

/**
 * Refuses a delivery before its body is decoded: no secret, a timestamp outside the window, a bad signature.
 */
final class DeliveryCheck {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Takes the settings the secrets and the skew tolerance are read from.
     *
     * @param Settings $settings The plugin's settings.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * The refusal a delivery earns, or null when it is timely and signed.
     *
     * @param WP_REST_Request $request The delivery.
     * @param string $rawBody The body exactly as received; the signature covers it.
     *
     * @return WP_Error|null `ffl_not_configured` (503), `ffl_stale_timestamp` (401) or `ffl_bad_signature` (401); null when it passes.
     */
    public function refusal(WP_REST_Request $request, string $rawBody): ?WP_Error {

        $secrets = $this->settings->webhookSecrets();

        if ($secrets === []) {
            return self::refuse('ffl_not_configured', 'Plugin has no webhook secret configured.', 503);
        }

        $timestamp = $request->get_header('x_ffl_timestamp');
        $signature = $request->get_header('x_ffl_signature');

        if (!Signature::timestampWithinSkew($timestamp, time(), $this->settings->skewTolerance())) {
            return self::refuse('ffl_stale_timestamp', 'Missing or out-of-window X-FFL-Timestamp.', 401);
        }

        if (!Signature::verify($signature, $timestamp, $rawBody, $secrets)) {
            return self::refuse('ffl_bad_signature', 'Signature verification failed.', 401);
        }

        return null;
    }

    /**
     * A refusal WordPress answers with the given status, counted in the hourly roll-up of refusals.
     *
     * @param string $code The error code.
     * @param string $message What the backend reads.
     * @param int $status The HTTP status.
     *
     * @return WP_Error The refusal.
     */
    private static function refuse(string $code, string $message, int $status): WP_Error {

        RefusalLog::record('Inbox delivery', $status, $code, $message);

        return new WP_Error($code, $message, ['status' => $status]);
    }
}
