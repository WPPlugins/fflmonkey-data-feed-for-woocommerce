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

namespace Fflmonkey\Feed\Catalog\Mapping;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * Reads a product's identity out of a catalog payload: canonical id, UPC, SKU and name.
 */
final class PayloadIdentity {

    /**
     * The canonical product id, from an int or a string of digits.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return int The positive canonical id.
     *
     * @throws InvalidPayloadException When product_id is missing, not positive or not numeric.
     */
    public function requireProductId(array $payload): int {

        $productId = $payload['product_id'] ?? null;

        if (is_int($productId) && $productId > 0) {
            return $productId;
        }

        if (is_string($productId) && preg_match('/^\d+$/', $productId) === 1 && (int) $productId > 0) {
            return (int) $productId;
        }

        if ($productId === null) {
            throw InvalidPayloadException::missingField('product_id');
        }

        throw InvalidPayloadException::badField('product_id', $productId, 'a positive integer');
    }

    /**
     * The UPC, always a string: leading zeros are significant.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     *
     * @return string The trimmed UPC.
     *
     * @throws InvalidPayloadException When upc is missing, blank, an integer or not a string.
     */
    public function requireUpc(array $payload): string {

        $upc = $payload['upc'] ?? null;

        if (is_int($upc)) {
            throw InvalidPayloadException::badField(
                'upc',
                $upc,
                'a string (an integer UPC has already lost any leading zeros)'
            );
        }

        if (!is_string($upc) || trim($upc) === '') {
            throw $upc === null
                ? InvalidPayloadException::missingField('upc')
                : InvalidPayloadException::badField('upc', $upc, 'a non-empty string');
        }

        return trim($upc);
    }

    /**
     * The SKU the backend sent, or "FFL-{upc}" when it sent none.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     * @param string $upc The UPC already read.
     *
     * @return string The trimmed SKU.
     */
    public function sku(array $payload, string $upc): string {

        $sku = $payload['sku'] ?? null;

        if (is_string($sku) && trim($sku) !== '') {
            return trim($sku);
        }

        return 'FFL-' . $upc;
    }

    /**
     * The title with its whitespace collapsed, or "FFL-{upc}" when it is blank.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     * @param string $upc The UPC already read.
     *
     * @return string The product name.
     */
    public function name(array $payload, string $upc): string {

        $title = PayloadScalar::string($payload['title'] ?? '');
        $title = trim(preg_replace('/\s+/u', ' ', $title) ?? $title);

        return $title !== '' ? $title : 'FFL-' . $upc;
    }
}
