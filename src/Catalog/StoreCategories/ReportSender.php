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

namespace Fflmonkey\Feed\Catalog\StoreCategories;

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * Sends one report and remembers how it went. Never throws: a claim, a heartbeat or a term edit must not break on it.
 */
final class ReportSender {

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var LastReport
     */
    private $lastReport;

    /**
     * Takes the client, the settings and the option the outcome is kept in.
     *
     * @param BackendClient $client The backend.
     * @param Settings $settings The plugin's settings.
     * @param LastReport $lastReport The remembered report.
     */
    public function __construct(BackendClient $client, Settings $settings, LastReport $lastReport) {

        $this->client     = $client;
        $this->settings   = $settings;
        $this->lastReport = $lastReport;
    }

    /**
     * Sends the body, or withholds it when it has no default category, which the backend refuses.
     *
     * @param array{categories:list<array<string,mixed>>, default_id:?string, truncated:bool} $payload The body `PUT /store-categories` takes.
     *
     * @return array{ok:bool, skipped?:string, error?:string, count?:int, truncated?:bool} The outcome.
     */
    public function send(array $payload): array {

        if ($payload['default_id'] === null) {
            return $this->withhold();
        }

        try {
            $response = $this->client->reportStoreCategories($payload);
        } catch (BackendException $exception) {
            return $this->fail($exception->getMessage(), $exception->reference());
        }

        $reportedAt = is_string($response['reported_at'] ?? null) ? $response['reported_at'] : gmdate('c');

        $this->lastReport->recordSuccess($this->settings->licenseId(), $payload, $reportedAt);

        return ['ok' => true, 'count' => count($payload['categories']), 'truncated' => $payload['truncated']];
    }

    /**
     * Keeps a set with no default category here, and says why.
     *
     * @return array{ok:bool, skipped:string, error:string} The outcome.
     */
    private function withhold(): array {

        $reason = 'The store has no default product category, so its categories were not reported.';

        PluginLog::write('warning', $reason);
        $this->lastReport->recordFailure($reason);

        return ['ok' => false, 'skipped' => 'no_default_category', 'error' => $reason];
    }

    /**
     * Logs a refusal or an outage; the hash is not recorded, so the next trigger sends again.
     *
     * @param string $error What the backend said.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return array{ok:bool, error:string} The outcome.
     */
    private function fail(string $error, string $reference): array {

        PluginLog::write('warning', 'Store categories could not be reported: ' . $error, $reference);
        $this->lastReport->recordFailure($error);

        return ['ok' => false, 'error' => $error];
    }
}
