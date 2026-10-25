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

namespace Fflmonkey\Feed\Admin\Subscribe;

use WP_Error;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\Backend\BackendUrl;
use Fflmonkey\Feed\Catalog\Backend\BackendRequest;

/**
 * Asks FFL Monkey, on this store's API token, whether a subscription restores its licence, and opens Stripe Checkout for a plan.
 */
final class RenewalClient {

    private const TIMEOUT_SECONDS = 15;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @param Settings $settings Where the backend, the licence id and the API token come from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * What a subscription would restore: `GET /license/{id}/renewal`.
     *
     * @return array{status: int, body: array<string, mixed>, reference: string} The status (0 when nothing answered), the decoded body and the backend's reference.
     */
    public function show(): array {

        if (!$this->settings->canCallBackend()) {
            return ['status' => 0, 'body' => [], 'reference' => ''];
        }

        return self::answer((new BackendRequest($this->settings))->get((new BackendUrl($this->settings))->build('/renewal'), self::TIMEOUT_SECONDS));
    }

    /**
     * Opens Stripe Checkout for a plan: `POST /license/{id}/renewal/checkout`.
     *
     * @param string $plan The plan's slug.
     *
     * @return array{status: int, body: array<string, mixed>, reference: string} The status (0 when nothing answered), the decoded body and the backend's reference.
     */
    public function checkout(string $plan): array {

        if (!$this->settings->canCallBackend()) {
            return ['status' => 0, 'body' => [], 'reference' => ''];
        }

        return self::answer((new BackendRequest($this->settings))->post((new BackendUrl($this->settings))->build('/renewal/checkout'), ['plan' => $plan], self::TIMEOUT_SECONDS));
    }

    /**
     * A `wp_remote_*` result as a status and a body.
     *
     * @param array<string, mixed>|WP_Error $response The result.
     *
     * @return array{status: int, body: array<string, mixed>, reference: string} The status, 0 for a request that failed, and the body, empty when it is not a JSON object.
     */
    private static function answer($response): array {

        if (is_wp_error($response)) {
            return ['status' => 0, 'body' => [], 'reference' => ''];
        }

        $body = json_decode((string) wp_remote_retrieve_body($response), true);

        return [
            'status'    => (int) wp_remote_retrieve_response_code($response),
            'body'      => is_array($body) ? $body : [],
            'reference' => ErrorReference::fromResponse($response),
        ];
    }
}
