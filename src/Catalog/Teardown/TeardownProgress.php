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

namespace Fflmonkey\Feed\Catalog\Teardown;

/**
 * The teardown's progress option: when the run started, how many products are drafts now, and whether it is done.
 */
final class TeardownProgress {

    /** `{started_at, drafted, done, stalled, requested, finished_at}`. The admin notice reads `done`. */
    public const OPTION = 'fflmonkey_feed_teardown_progress';

    /**
     * Marks a run as started.
     *
     * @param bool $requested Whether the merchant asked for it.
     *
     * @return void
     */
    public function start(bool $requested): void {

        $progress = [
            'started_at' => gmdate('c'),
            'drafted'    => 0,
            'done'       => false,
        ];

        if ($requested) {
            $progress['requested'] = true;
        }

        update_option(self::OPTION, $progress, false);
    }

    /**
     * Adds a batch's count. Only rows that became drafts count, so a row that cannot be drafted is never counted twice.
     *
     * @param int $draftedThisBatch How many products the batch drafted.
     *
     * @return void
     */
    public function recordBatch(int $draftedThisBatch): void {

        $progress = $this->load();

        update_option(self::OPTION, [
            'started_at' => $progress['started_at'] ?? gmdate('c'),
            'drafted'    => (int) ($progress['drafted'] ?? 0) + $draftedThisBatch,
            'done'       => false,
            'stalled'    => $draftedThisBatch === 0,
        ], false);
    }

    /**
     * Marks the run as done.
     *
     * @param bool $requested Whether the merchant asked for it.
     *
     * @return void
     */
    public function finish(bool $requested): void {

        $progress = $this->load();

        update_option(self::OPTION, [
            'started_at'  => $progress['started_at'] ?? gmdate('c'),
            'drafted'     => (int) ($progress['drafted'] ?? 0),
            'done'        => true,
            'stalled'     => false,
            'requested'   => $requested,
            'finished_at' => gmdate('c'),
        ], false);
    }

    /**
     * The progress recorded so far.
     *
     * @return array<string, mixed> The progress, or an empty array.
     */
    private function load(): array {

        $progress = get_option(self::OPTION, []);

        return is_array($progress) ? $progress : [];
    }
}
