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
 * The door's public facts from `GET /api/v1/plugin/connect/landing`: free days, guarantee, distributors with logos, the wall's tiles, the sign-in providers; cached for an hour.
 */
final class LandingFacts {

    private const TRANSIENT = 'fflmonkey_feed_connect_landing';

    /** Seconds a fetched answer is kept. */
    private const LIFETIME_SECONDS = 3600;

    /** Seconds a failed fetch is kept as "nothing" before asking again. */
    private const FAILED_LIFETIME_SECONDS = 300;

    private const TIMEOUT_SECONDS = 5;

    /**
     * @readonly
     *
     * @var Connection
     */
    private $connection;

    /**
     * The facts of the backend a connection points at.
     *
     * @param Connection $connection The connection naming the backend's origin.
     */
    public function __construct(Connection $connection) {

        $this->connection = $connection;
    }

    /**
     * The facts, from the cache or fetched.
     *
     * @return array{trial_days:int, guarantee_days:int, distributors:list<array{name:string, logo:string}>, wall:list<array{src:string, title:string, price:mixed, was:mixed}>, social:list<array{name:string, label:string, start_url:string}>} Typed, with 0 and [] for what could not be fetched.
     */
    public function get(): array {

        $cached = get_transient(self::TRANSIENT);

        if (is_array($cached)) {
            return self::normalise($cached);
        }

        $body = $this->fetch();

        if ($body === null) {
            set_transient(self::TRANSIENT, [], self::FAILED_LIFETIME_SECONDS);

            return self::normalise([]);
        }

        set_transient(self::TRANSIENT, $body, self::LIFETIME_SECONDS);

        return self::normalise($body);
    }

    /**
     * Ask the backend.
     *
     * @return array<string,mixed>|null The decoded answer, or null when it was not a 200 carrying a JSON object.
     */
    private function fetch(): ?array {

        $response = wp_remote_get($this->connection->backendOrigin() . '/api/v1/plugin/connect/landing', [
            'timeout'     => self::TIMEOUT_SECONDS,
            'redirection' => 0,
            'headers'     => ['Accept' => 'application/json'],
        ]);

        if (is_wp_error($response) || (int) wp_remote_retrieve_response_code($response) !== 200) {
            PluginLog::write('warning', 'The connect screens\' facts could not be fetched: ' . (
                is_wp_error($response) ? $response->get_error_message() : 'HTTP ' . wp_remote_retrieve_response_code($response)
            ), ErrorReference::fromResponse($response));

            return null;
        }

        $body = json_decode((string) wp_remote_retrieve_body($response), true);

        return is_array($body) ? $body : null;
    }

    /**
     * Only what the door draws, typed, so a malformed answer draws less rather than breaking the page.
     *
     * @param array<string,mixed> $body The answer, or [].
     *
     * @return array{trial_days:int, guarantee_days:int, distributors:list<array{name:string, logo:string}>, wall:list<array{src:string, title:string, price:mixed, was:mixed}>, social:list<array{name:string, label:string, start_url:string}>} The facts.
     */
    private static function normalise(array $body): array {

        return [
            'trial_days'     => max(0, (int) ($body['trial_days'] ?? 0)),
            'guarantee_days' => max(0, (int) ($body['guarantee_days'] ?? 0)),
            'distributors'   => self::distributors((array) ($body['distributors'] ?? [])),
            'wall'           => self::tiles((array) ($body['wall'] ?? [])),
            'social'         => self::providers((array) ($body['social'] ?? [])),
        ];
    }

    /**
     * The sign-in providers with a name, a label and a web start address.
     *
     * @param array<int,mixed> $entries The answer's `social`.
     *
     * @return list<array{name:string, label:string, start_url:string}> Those that are complete.
     */
    private static function providers(array $entries): array {

        $providers = [];

        foreach ($entries as $provider) {
            if (!is_array($provider) || !is_string($provider['name'] ?? null) || !is_string($provider['label'] ?? null) || !is_string($provider['start_url'] ?? null)) {
                continue;
            }

            if (preg_match('/^[a-z0-9_-]+$/', $provider['name']) !== 1 || preg_match('#^https?://#', $provider['start_url']) !== 1) {
                continue;
            }

            $providers[] = ['name' => $provider['name'], 'label' => $provider['label'], 'start_url' => $provider['start_url']];
        }

        return $providers;
    }

    /**
     * The distributors with a name and a logo.
     *
     * @param array<int,mixed> $entries The answer's `distributors`.
     *
     * @return list<array{name:string, logo:string}> Those with a string name and a non-empty logo URL.
     */
    private static function distributors(array $entries): array {

        $distributors = [];

        foreach ($entries as $distributor) {
            if (!is_array($distributor) || !is_string($distributor['name'] ?? null) || !is_string($distributor['logo'] ?? null) || $distributor['logo'] === '') {
                continue;
            }

            $distributors[] = ['name' => $distributor['name'], 'logo' => $distributor['logo']];
        }

        return $distributors;
    }

    /**
     * The wall's tiles with an image.
     *
     * @param array<int,mixed> $entries The answer's `wall`.
     *
     * @return list<array{src:string, title:string, price:mixed, was:mixed}> Those with a non-empty `src`; `price` and `was` only when numeric.
     */
    private static function tiles(array $entries): array {

        $tiles = [];

        foreach ($entries as $tile) {
            if (!is_array($tile) || !is_string($tile['src'] ?? null) || $tile['src'] === '') {
                continue;
            }

            $tiles[] = [
                'src'   => $tile['src'],
                'title' => is_string($tile['title'] ?? null) ? $tile['title'] : '',
                'price' => is_numeric($tile['price'] ?? null) ? $tile['price'] : null,
                'was'   => is_numeric($tile['was'] ?? null) ? $tile['was'] : null,
            ];
        }

        return $tiles;
    }
}
