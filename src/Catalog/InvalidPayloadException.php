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

namespace Fflmonkey\Feed\Catalog;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

use RuntimeException;

/**
 * A catalog payload broke the read API contract: an identity field is missing, or a value is the wrong shape.
 */
final class InvalidPayloadException extends RuntimeException {

    /**
     * A required field is absent.
     *
     * @param string $field The field name.
     *
     * @return self The exception.
     */
    public static function missingField(string $field): self {

        return new self(sprintf('Catalog payload is missing required field "%s".', $field));
    }

    /**
     * A field holds a value of the wrong shape.
     *
     * @param string $field The field name.
     * @param mixed $value The value as received.
     * @param string $expected What the contract calls for.
     *
     * @return self The exception.
     */
    public static function badField(string $field, $value, string $expected): self {

        return new self(sprintf(
            'Catalog payload field "%s" is %s, expected %s.',
            $field,
            var_export($value, true),
            $expected
        ));
    }
}
