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

namespace Fflmonkey\Feed\Connect;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;

/**
 * One JSON POST to an onboarding endpoint, with its failure put into words and logged under a reference.
 */
final class BackendPost {

    /** Short: a post runs inline while an admin page renders. */
    public const TIMEOUT_SECONDS = 12;

    /**
     * @readonly
     *
     * @var BackendOrigin
     */
    private $backendOrigin;

    /**
     * Posts to the resolved backend origin.
     *
     * @param BackendOrigin $backendOrigin Where every path is appended to.
     */
    public function __construct(BackendOrigin $backendOrigin) {

        $this->backendOrigin = $backendOrigin;
    }

    /**
     * POST JSON to `/api/v1{$path}` and read the JSON answer.
     *
     * @param string $path The endpoint under `/api/v1`, with its leading slash.
     * @param array<string, mixed> $payload The JSON body.
     * @param int $timeout Seconds to wait; longer than the default only for a call that waits on the backend calling this store back.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} `ok` for a 2xx; `status` 0 when the host could not be reached; `reference` the failure was logged under, '' for a 2xx.
     */
    public function post(string $path, array $payload, int $timeout = self::TIMEOUT_SECONDS): array {

        $url = $this->backendOrigin->value() . '/api/v1' . $path;

        $response = wp_remote_post($url, [
            'timeout' => $timeout,
            // A 302 means the wrong backend URL, not a page to follow.
            'redirection' => 0,
            'headers'     => [
                'Accept'       => 'application/json',
                'Content-Type' => 'application/json',
            ],
            'body' => (string) wp_json_encode($payload),
        ]);

        if (is_wp_error($response)) {
            return self::logged($path, self::unreachable($url, $response->get_error_message()), ErrorReference::generate());
        }

        $status  = (int) wp_remote_retrieve_response_code($response);
        $rawBody = (string) wp_remote_retrieve_body($response);
        $body    = json_decode($rawBody, true);
        $body    = is_array($body) ? $body : [];

        if ($status >= 200 && $status < 300) {
            return ['ok' => true, 'status' => $status, 'body' => $body, 'error' => '', 'reference' => ''];
        }

        return self::logged($path, [
            'ok'     => false,
            'status' => $status,
            'body'   => $body,
            'error'  => self::describeFailure($status, $body, $rawBody, $url),
        ], ErrorReference::forResponse($response));
    }

    /**
     * A failed post, logged under its reference.
     *
     * @param string $path The endpoint under `/api/v1`.
     * @param array{ok: bool, status: int, body: array<string, mixed>, error: string} $answer The failure.
     * @param string $reference The backend's reference for its answer, else this store's own.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string, reference: string} The failure, with the reference to show.
     */
    private static function logged(string $path, array $answer, string $reference): array {

        $status = $answer['status'];

        $answer['reference'] = ErrorReference::shownFor($status, PluginLog::write(
            $status === 0 || $status >= 500 ? 'error' : 'warning',
            sprintf('POST /api/v1%s answered %s: %s', $path, $status === 0 ? 'nothing' : 'HTTP ' . $status, $answer['error']),
            $reference
        ));

        return $answer;
    }

    /**
     * The answer for a request that never reached the host.
     *
     * @param string $url The URL that was posted to.
     * @param string $reason WordPress's transport error message.
     *
     * @return array{ok: bool, status: int, body: array<string, mixed>, error: string} Not ok, status 0, naming the host.
     */
    private static function unreachable(string $url, string $reason): array {

        return [
            'ok'     => false,
            'status' => 0,
            'body'   => [],
            'error'  => sprintf(
                /* translators: 1: the server's host name, 2: why the request failed. */
                __('Could not reach %1$s: %2$s', 'fflmonkey-data-feed-for-woocommerce'),
                (string) wp_parse_url($url, PHP_URL_HOST),
                $reason
            ),
        ];
    }

    /**
     * A non-2xx answer in words a merchant can act on.
     *
     * @param int $status The HTTP status.
     * @param array<string, mixed> $body The decoded JSON body, empty when there was none.
     * @param string $rawBody The body as received.
     * @param string $url The URL that was posted to.
     *
     * @return string The backend's own message when it sent one, else a line for the status.
     */
    private static function describeFailure(int $status, array $body, string $rawBody, string $url): string {

        if (isset($body['message']) && is_string($body['message']) && $body['message'] !== '') {
            return $body['message'];
        }

        if ($status === 429) {
            return __('The server asked us to slow down. Wait a minute and reload.', 'fflmonkey-data-feed-for-woocommerce');
        }

        if ($status >= 500) {
            /* translators: %d: the HTTP status code. */
            return sprintf(__('The server returned an error (HTTP %d). This is usually temporary.', 'fflmonkey-data-feed-for-woocommerce'), $status);
        }

        if ($status >= 300 && $status < 400) {
            return sprintf(
                /* translators: %s: the server's host name. */
                __('The server answered with a redirect instead of JSON, which usually means %s is not the backend URL.', 'fflmonkey-data-feed-for-woocommerce'),
                (string) wp_parse_url($url, PHP_URL_HOST)
            );
        }

        /* translators: 1: the HTTP status code, 2: the address that was called, 3: the start of the answer. */
        return sprintf(__('HTTP %1$d from %2$s: %3$s', 'fflmonkey-data-feed-for-woocommerce'), $status, $url, substr($rawBody, 0, 200));
    }
}
