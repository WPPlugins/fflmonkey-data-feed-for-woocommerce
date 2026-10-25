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

namespace Fflmonkey\Feed\Sync\InitialSync;

use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\WalkGuards;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\DraftingPass;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\DepartureQuery;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\DepartureDrafter;
use Fflmonkey\Feed\Sync\InitialSync\Reconcile\ReconciliationRefused;

/**
 * Drafts the products a completed walk did not see: the guards, then the set difference, then the drafting.
 */
final class Reconciliation {

    /** Where the last run's numbers are kept, for the admin panel. */
    public const OPTION_LAST = 'fflmonkey_feed_last_reconcile';

    /**
     * @readonly
     *
     * @var WalkGuards
     */
    private $guards;

    /**
     * @readonly
     *
     * @var DraftingPass
     */
    private $pass;

    /**
     * Wires the pass.
     *
     * @param BackendClient $client Answers the catalog's current size.
     * @param SyncStateStore $store The walk's state.
     * @param WalkLedger|null $ledger What the walk saw, or null for the default table.
     */
    public function __construct(BackendClient $client, SyncStateStore $store, ?WalkLedger $ledger = null) {

        $ledger = $ledger ?? new WalkLedger();

        $this->guards = new WalkGuards($client, $store, $ledger);
        $this->pass   = new DraftingPass(new DepartureQuery($ledger), new DepartureDrafter());
    }

    /**
     * Runs the pass and records its outcome, a refusal as visibly as a success.
     *
     * @param bool $apply Write. False, the default at every caller, reports only.
     * @param int|null $limit Stop after this many products. Null for no cap.
     *
     * @return ReconciliationResult
     */
    public function run(bool $apply = false, ?int $limit = null): ReconciliationResult {

        $result = $this->guardedRun($apply, $limit);

        update_option(self::OPTION_LAST, $result->toArray(), false);

        PluginLog::write($result->ran ? 'info' : 'warning', $result->summary());

        return $result;
    }

    /**
     * The last run's numbers.
     *
     * @return array<string,mixed>|null Null when no pass has run.
     */
    public function last(): ?array {

        $raw = get_option(self::OPTION_LAST, null);

        return is_array($raw) ? $raw : null;
    }

    /**
     * The guards, then the drafting.
     *
     * @param bool $apply Whether to write.
     * @param int|null $limit The cap on the pass, or null for none.
     *
     * @return ReconciliationResult
     */
    private function guardedRun(bool $apply, ?int $limit): ReconciliationResult {

        try {
            $walk = $this->guards->eligibleWalk();
        } catch (ReconciliationRefused $refused) {
            return $refused->result();
        }

        return $this->pass->run($walk, $apply, $limit);
    }
}
