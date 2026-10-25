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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\StoreCategories\LastReport;
use Fflmonkey\Feed\Catalog\StoreCategories\ReportSender;
use Fflmonkey\Feed\Catalog\StoreCategories\ReportSchedule;
use Fflmonkey\Feed\Catalog\StoreCategories\StoreCategoryTerms;
use Fflmonkey\Feed\Catalog\StoreCategories\StoreCategoryFingerprint;

/**
 * Tells the backend which categories this store has: after a claim, before a heartbeat when they changed, and a minute after one changes.
 */
final class StoreCategoryReporter {

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var ReportSender
     */
    private $sender;

    /**
     * @readonly
     *
     * @var LastReport
     */
    private $lastReport;

    /**
     * @readonly
     *
     * @var int
     */
    private $limit = StoreCategorySet::MAX_CATEGORIES;

    public const HOOK = ReportSchedule::HOOK;

    public const GROUP = ReportSchedule::GROUP;

    public const OPTION_LAST = LastReport::OPTION;

    public const DEBOUNCE_SECONDS = ReportSchedule::DEBOUNCE_SECONDS;

    /**
     * Takes the backend client, the settings and how many categories a report may carry.
     *
     * @param BackendClient $client The backend.
     * @param Settings $settings The plugin's settings.
     * @param int $limit The most categories one report carries.
     */
    public function __construct(BackendClient $client, Settings $settings, int $limit = StoreCategorySet::MAX_CATEGORIES) {

        $this->settings   = $settings;
        $this->lastReport = new LastReport();
        $this->sender     = new ReportSender($client, $settings, $this->lastReport);
        $this->limit      = $limit;
    }

    /**
     * Reports now, whatever was reported before.
     *
     * @return array{ok:bool, skipped?:string, error?:string, count?:int, truncated?:bool} The outcome; `skipped: not_connected` without a connection.
     */
    public function report(): array {

        if (!$this->settings->canCallBackend()) {
            return ['ok' => false, 'skipped' => 'not_connected'];
        }

        return $this->sender->send($this->payload());
    }

    /**
     * Reports when the set, or the licence it belongs to, changed since the last successful report.
     *
     * @return array{ok:bool, skipped?:string, error?:string, count?:int, truncated?:bool} The outcome; `skipped: unchanged` when nothing would change.
     */
    public function reportIfChanged(): array {

        if (!$this->settings->canCallBackend()) {
            return ['ok' => false, 'skipped' => 'not_connected'];
        }

        $payload = $this->payload();

        if (StoreCategoryFingerprint::isUnchanged($this->lastReport->read(), $payload, $this->settings->licenseId())) {
            return ['ok' => true, 'skipped' => 'unchanged'];
        }

        return $this->sender->send($payload);
    }

    /**
     * The body `PUT /store-categories` takes.
     *
     * @return array{categories:list<array{id:string, parent:?string, name:string, slug:string, count:int, ours:bool, canonical_slug:?string}>, default_id:?string, truncated:bool} The set, as StoreCategorySet decides it.
     */
    public function payload(): array {

        return StoreCategorySet::build(
            StoreCategoryTerms::read(),
            CategorySynchronizer::defaultCategoryId(),
            $this->limit
        );
    }

    /**
     * The remembered report.
     *
     * @return array<string,mixed> The option, or `[]` when there is none.
     */
    public function last(): array {

        return $this->lastReport->read();
    }

    /**
     * Asks for a report a minute from now, once.
     *
     * @return void
     */
    public static function scheduleSoon(): void {

        ReportSchedule::scheduleSoon();
    }

    /**
     * Every change to the store's categories asks for a report.
     *
     * @return void
     */
    public static function registerTermHooks(): void {

        ReportSchedule::onTermChange([self::class, 'scheduleSoon']);
    }
}
