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

namespace Fflmonkey\Feed\Sync\Heartbeat;

use Throwable;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\StoreCategoryReporter;

/**
 * The store's own categories, reported before the check-in when they changed.
 */
final class StoreCategoryReport {

    /**
     * @readonly
     *
     * @var StoreCategoryReporter|null
     */
    private $reporter;

    /**
     * Takes the reporter, or null to report nothing.
     *
     * @param StoreCategoryReporter|null $reporter The reporter.
     */
    public function __construct(?StoreCategoryReporter $reporter) {

        $this->reporter = $reporter;
    }

    /**
     * Reports when the set changed. Never throws: the check-in must still go out.
     *
     * @return string|null `reported`, `unchanged`, `failed`, or why it was not sent (`no_default_category`, `not_connected`); null without a reporter.
     */
    public function send(): ?string {

        if ($this->reporter === null) {
            return null;
        }

        try {
            $outcome = $this->reporter->reportIfChanged();
        } catch (Throwable $exception) {
            PluginLog::write('warning', 'Store category report failed: ' . $exception->getMessage());

            return 'failed';
        }

        if (is_string($outcome['skipped'] ?? null)) {
            return $outcome['skipped'];
        }

        return ($outcome['ok'] ?? false) ? 'reported' : 'failed';
    }
}
