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

use InvalidArgumentException;
use Fflmonkey\Feed\Support\Money;
use Fflmonkey\Feed\Catalog\InvalidPayloadException;

/**
 * Reads a money or measurement field out of a catalog payload as the decimal string it arrived as.
 */
final class PayloadMoney {

    /**
     * The field as a decimal string, byte for byte, or null when it is absent, null or empty.
     *
     * @param array<string,mixed> $payload The object holding the field.
     * @param string $field The field name.
     *
     * @return string|null The decimal string, or null.
     *
     * @throws InvalidPayloadException When the value is a float, another non-string, or not a decimal string.
     */
    public function read(array $payload, string $field): ?string {

        $value = $payload[$field] ?? null;

        if ($value === null || $value === '') {
            return null;
        }

        if (is_int($value)) {
            $value = (string) $value;
        }

        if (is_float($value)) {
            throw InvalidPayloadException::badField(
                $field,
                $value,
                'a decimal string (a JSON float has already lost precision)'
            );
        }

        if (!is_string($value)) {
            throw InvalidPayloadException::badField($field, $value, 'a decimal string');
        }

        try {
            return Money::exact($value);
        } catch (InvalidArgumentException $exception) {
            throw InvalidPayloadException::badField($field, $value, 'a decimal string');
        }
    }

    /**
     * One axis of the nested `dimensions` object, in inches, or null when there is no such object.
     *
     * @param array<string,mixed> $payload One product entry from the catalog read API.
     * @param string $axis `length`, `width` or `height`.
     *
     * @return string|null The decimal string, or null.
     *
     * @throws InvalidPayloadException When the axis is present but not a decimal string.
     */
    public function dimension(array $payload, string $axis): ?string {

        $dimensions = $payload['dimensions'] ?? null;

        if (!is_array($dimensions)) {
            return null;
        }

        return $this->read($dimensions, $axis);
    }
}
