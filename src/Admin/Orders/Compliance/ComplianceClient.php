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

namespace Fflmonkey\Feed\Admin\Orders\Compliance;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\Backend\ErrorBody;
use Fflmonkey\Feed\Catalog\Backend\BackendUrl;
use Fflmonkey\Feed\Catalog\Backend\BackendRequest;
use Fflmonkey\Feed\Catalog\Backend\ResponseDecoder;

/**
 * Asks the backend what one state says about some catalog products: `GET /license/{id}/compliance`.
 */
final class ComplianceClient {

    /** Short: the order page waits for the answer the first time it is asked. */
    private const TIMEOUT_SECONDS = 5;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * Wires the client for the configured backend and licence.
     *
     * @param Settings $settings Where the backend URL, the licence id and the API token come from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
    }

    /**
     * What the state says about the products: its name, the notice's words, and each product's line and law.
     *
     * @param list<int> $ids At most ComplianceQuery::MAX_IDS catalog ids.
     * @param string $state The two-letter state.
     *
     * @return array{state_name: string, notice: array<string, mixed>|null, products: array<int, array<string, mixed>>} The answer.
     *
     * @throws BackendException When the store is not connected or the request fails.
     */
    public function forState(array $ids, string $state): array {

        if (!$this->settings->canCallBackend()) {
            throw BackendException::permanent('Backend connection is not configured.');
        }

        $url    = (new BackendUrl($this->settings))->build('/compliance', ['ids' => implode(',', $ids), 'state' => $state]);
        $answer = (new ResponseDecoder(new ErrorBody()))->decode((new BackendRequest($this->settings))->get($url, self::TIMEOUT_SECONDS), $url);

        return [
            'state_name' => is_string($answer['state_name'] ?? null) ? $answer['state_name'] : $state,
            'notice'     => is_array($answer['notice']['merchant'] ?? null) ? $answer['notice']['merchant'] : null,
            'products'   => self::byId($answer['products'] ?? []),
        ];
    }

    /**
     * The answered products, keyed by catalog id; anything without an id is dropped.
     *
     * @param mixed $products The answer's `products`.
     *
     * @return array<int, array<string, mixed>> The products.
     */
    private static function byId($products): array {

        $byId = [];

        foreach (is_array($products) ? $products : [] as $product) {
            if (is_array($product) && (int) ($product['id'] ?? 0) > 0) {
                $byId[(int) $product['id']] = $product;
            }
        }

        return $byId;
    }
}
