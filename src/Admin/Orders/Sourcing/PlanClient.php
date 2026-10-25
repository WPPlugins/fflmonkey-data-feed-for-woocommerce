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

namespace Fflmonkey\Feed\Admin\Orders\Sourcing;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Catalog\Backend\ErrorBody;
use Fflmonkey\Feed\Catalog\Backend\BackendUrl;
use Fflmonkey\Feed\Catalog\Backend\BackendRequest;
use Fflmonkey\Feed\Catalog\Backend\ResponseDecoder;

/**
 * Asks the backend how to buy one order: `POST /license/{id}/sourcing-plan`.
 */
final class PlanClient {

    private const TIMEOUT_SECONDS = 15;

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
     * The plan for the order the body describes.
     *
     * @param array<string,mixed> $body The body PlanRequest built.
     *
     * @return array<string,mixed> The decoded answer.
     *
     * @throws BackendException When the store is not connected or the request fails.
     */
    public function plan(array $body): array {

        if (!$this->settings->canCallBackend()) {
            throw BackendException::permanent('Backend connection is not configured.');
        }

        $url = (new BackendUrl($this->settings))->build('/sourcing-plan');

        return (new ResponseDecoder(new ErrorBody()))->decode(
            (new BackendRequest($this->settings))->post($url, $body, self::TIMEOUT_SECONDS),
            $url
        );
    }
}
