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

namespace Fflmonkey\Feed\Support;

use WP_Error;

/**
 * The reference an error is logged under and quoted by: this store's own `WP-`, or the backend's `BE-` from its answer.
 */
final class ErrorReference {

    /** The prefix of a reference this store wrote. */
    public const PREFIX = 'WP-';

    /** The response header that carries the backend's reference. */
    public const HEADER = 'x-ffl-error-reference';

    /** Answers a person can act on alone. */
    private const SELF_SERVICE_STATUSES = [409, 422, 429];

    /** Crockford base32. */
    private const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

    private const LENGTH = 8;

    /** A reference the backend wrote: `BE-` and eight Crockford base32 characters. */
    private const BACKEND_PATTERN = '/^BE-[0-9A-HJKMNP-TV-Z]{8}$/';

    /** A reference either side wrote. */
    private const ANY_PATTERN = '/^(WP|BE)-[0-9A-HJKMNP-TV-Z]{8}$/';

    /**
     * A new reference, such as `WP-7K3QX9PM`.
     *
     * @return string The prefix and eight random Crockford base32 characters.
     */
    public static function generate(): string {

        $characters = '';
        $lastIndex  = strlen(self::ALPHABET) - 1;

        for ($position = 0; $position < self::LENGTH; $position++) {
            $characters .= self::ALPHABET[random_int(0, $lastIndex)];
        }

        return self::PREFIX . $characters;
    }

    /**
     * The backend's reference in a header's value.
     *
     * @param mixed $value What `wp_remote_retrieve_header()` answered: a string, or a list when the header came more than once.
     *
     * @return string The reference, or '' when the value is not one.
     */
    public static function fromHeader($value): string {

        if (is_array($value)) {
            $value = reset($value);
        }

        if (!is_string($value)) {
            return '';
        }

        $reference = strtoupper(trim($value));

        return preg_match(self::BACKEND_PATTERN, $reference) === 1 ? $reference : '';
    }

    /**
     * A reference carried in a link, in any case, when it is one.
     *
     * @param string $candidate The value as read.
     *
     * @return string The reference in capitals, or '' when the value is not one.
     */
    public static function parse(string $candidate): string {

        $reference = strtoupper(trim($candidate));

        return preg_match(self::ANY_PATTERN, $reference) === 1 ? $reference : '';
    }

    /**
     * The backend's reference on a `wp_remote_*` answer.
     *
     * @param array<string,mixed>|WP_Error $response The answer.
     *
     * @return string The reference, or '' when the answer carried none.
     */
    public static function fromResponse($response): string {

        return self::fromHeader(wp_remote_retrieve_header($response, self::HEADER));
    }

    /**
     * The backend's reference on a `wp_remote_*` answer, else a new one of this store's.
     *
     * @param array<string,mixed>|WP_Error $response The answer.
     *
     * @return string The reference.
     */
    public static function forResponse($response): string {

        $reference = self::fromResponse($response);

        return $reference !== '' ? $reference : self::generate();
    }

    /**
     * The reference a person is shown for an answer: none for one they can act on alone (a value to correct, a state to change, a wait).
     *
     * @param int $status The answer's HTTP status.
     * @param string $reference The reference the log holds it under.
     *
     * @return string The reference, or '' when there is nothing for support to look up.
     */
    public static function shownFor(int $status, string $reference): string {

        return in_array($status, self::SELF_SERVICE_STATUSES, true) ? '' : $reference;
    }

    /**
     * A log line that starts with its reference, so the log's search finds it.
     *
     * @param string $reference The reference.
     * @param string $message The line.
     *
     * @return string The reference in brackets, then the line.
     */
    public static function logLine(string $reference, string $message): string {

        return '[' . $reference . '] ' . $message;
    }

    /**
     * A message as a merchant reads it, with the reference to quote after it.
     *
     * @param string $message The message, or '' for the reference alone.
     * @param string $reference The reference, or '' for the message alone.
     *
     * @return string The message, then "Reference: WP-…".
     */
    public static function appendTo(string $message, string $reference): string {

        if ($reference === '') {
            return $message;
        }

        /* translators: %s: the reference the store's log knows this error by, such as WP-7K3QX9PM. */
        $line    = sprintf(__('Reference: %s', 'fflmonkey-data-feed-for-woocommerce'), $reference);
        $message = trim($message);

        return $message === '' ? $line : $message . ' ' . $line;
    }
}
