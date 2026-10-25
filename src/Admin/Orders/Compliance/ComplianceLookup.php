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

use Throwable;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;

/**
 * The backend's compliance answer for some catalog products in one state, cached so a page shown again does not ask again.
 */
final class ComplianceLookup {

    /** How long an answer is kept. */
    public const ANSWER_TTL = 15 * MINUTE_IN_SECONDS;

    /** How long "no answer" is kept when the backend could not be asked, so a down backend is not asked on every page. */
    public const FAILURE_TTL = MINUTE_IN_SECONDS;

    /**
     * @readonly
     *
     * @var ComplianceClient
     */
    private $client;

    /**
     * Wires the lookup.
     *
     * @param Settings $settings Where the backend connection comes from.
     */
    public function __construct(Settings $settings) {

        $this->client = new ComplianceClient($settings);
    }

    /**
     * What the state says about the products, as ComplianceClient gives it; empty when the backend could not be asked.
     *
     * The notice's lead counts the products asked about, so they are asked in one request: the first hundred, by catalog id.
     *
     * @param list<int|string> $ids The catalog ids.
     * @param string $state The two-letter state.
     *
     * @return array<string, mixed> The answer, or [] when there is none.
     */
    public function forState(array $ids, string $state): array {

        $ids = array_slice(ComplianceQuery::ids($ids), 0, ComplianceQuery::MAX_IDS);

        if ($ids === []) {
            return [];
        }

        $key    = ComplianceQuery::cacheKey($ids, $state);
        $cached = get_transient($key);

        if (is_array($cached)) {
            return $cached;
        }

        try {
            $answer = $this->client->forState($ids, $state);
        } catch (Throwable $failure) {
            PluginLog::write('warning', 'Compliance lookup failed: ' . $failure->getMessage());
            set_transient($key, [], self::FAILURE_TTL);

            return [];
        }

        set_transient($key, $answer, self::ANSWER_TTL);

        return $answer;
    }
}
