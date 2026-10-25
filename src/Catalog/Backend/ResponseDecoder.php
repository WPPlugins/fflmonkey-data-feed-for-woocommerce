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

namespace Fflmonkey\Feed\Catalog\Backend;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use WP_Error;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * Turns a `wp_remote_*` result into the decoded JSON body of a 200, or a typed BackendException.
 */
final class ResponseDecoder {

    /** Statuses that say the request itself is wrong, so a retry cannot change the answer. */
    private const PERMANENT_STATUSES = [401, 403, 404, 422];

    /** How much of an error body the message keeps. */
    private const BODY_EXCERPT_LENGTH = 500;

    /**
     * @readonly
     *
     * @var ErrorBody
     */
    private $errorBody;

    /**
     * Decodes responses, reading error bodies with the given reader.
     *
     * @param ErrorBody $errorBody Reads the error code and the licence state out of an error body.
     */
    public function __construct(ErrorBody $errorBody) {

        $this->errorBody = $errorBody;
    }

    /**
     * The decoded body of a 200 response.
     *
     * @param array<string,mixed>|WP_Error $response The `wp_remote_*` result.
     * @param string $url The URL requested, named in the message.
     *
     * @return array<string,mixed> The decoded JSON object.
     *
     * @throws BackendException Transient when the request failed or the backend is unavailable, permanent when the answer cannot be used.
     */
    public function decode($response, string $url): array {

        if (is_wp_error($response)) {
            throw BackendException::transient('Catalog request failed: ' . $response->get_error_message());
        }

        $status = (int) wp_remote_retrieve_response_code($response);
        $body   = (string) wp_remote_retrieve_body($response);

        if ($status !== 200) {
            throw $this->failure($status, $body, $url, ErrorReference::fromResponse($response));
        }

        return $this->parse($body);
    }

    /**
     * The exception a status other than 200 becomes.
     *
     * @param int $status The HTTP status.
     * @param string $body The raw response body.
     * @param string $url The URL requested.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return BackendException Permanent for a redirect, 401, 403, 404 and 422; transient otherwise. A 403 for an unentitled licence carries its state; a 409 for paused sync is flagged.
     */
    private function failure(int $status, string $body, string $url, string $reference): BackendException {

        if ($status >= 300 && $status < 400) {
            return BackendException::permanent(sprintf(
                'HTTP %d redirect from %s: the API answered with a redirect instead of JSON, '
                . 'which usually means the token is missing or expired, or the URL is not the v1 API base.',
                $status,
                $url
            ), $reference);
        }

        $detail = sprintf('HTTP %d from %s: %s', $status, $url, substr($body, 0, self::BODY_EXCERPT_LENGTH));

        if ($status === 403) {
            $licenseState = $this->errorBody->licenseState($body);

            if ($licenseState !== null) {
                return BackendException::notEntitled($licenseState, $detail, $reference)->withStatus($status);
            }
        }

        if ($status === 409 && $this->errorBody->errorCode($body) === 'sync_paused') {
            return BackendException::syncPaused($detail, $reference)->withStatus($status);
        }

        $exception = in_array($status, self::PERMANENT_STATUSES, true)
            ? BackendException::permanent($detail, $reference)
            : BackendException::transient($detail, $reference);

        return $exception->withStatus($status);
    }

    /**
     * The body as a JSON object.
     *
     * @param string $body The raw response body.
     *
     * @return array<string,mixed> The decoded object.
     *
     * @throws BackendException Permanent when the body is not valid JSON or not an object.
     */
    private function parse(string $body): array {

        $decoded = json_decode($body, true, 64);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw BackendException::permanent('Catalog response is not valid JSON: ' . json_last_error_msg());
        }

        if (!is_array($decoded)) {
            throw BackendException::permanent('Catalog response is not a JSON object.');
        }

        return $decoded;
    }
}
