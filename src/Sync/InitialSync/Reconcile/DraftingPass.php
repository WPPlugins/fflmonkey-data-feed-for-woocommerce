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

namespace Fflmonkey\Feed\Sync\InitialSync\Reconcile;

use Fflmonkey\Feed\Sync\InitialSync\ReconciliationResult;

/**
 * Walks the candidates in batches and drafts them, or only lists them on a dry run.
 */
final class DraftingPass {

    /** Candidates resolved per round trip, so memory stays flat on a drift of any size. */
    private const BATCH = 200;

    /**
     * @readonly
     *
     * @var DepartureQuery
     */
    private $query;

    /**
     * @readonly
     *
     * @var DepartureDrafter
     */
    private $drafter;

    /**
     * Pairs the query with the drafter.
     *
     * @param DepartureQuery $query Finds the candidates.
     * @param DepartureDrafter $drafter Drafts one.
     */
    public function __construct(DepartureQuery $query, DepartureDrafter $drafter) {

        $this->query   = $query;
        $this->drafter = $drafter;
    }

    /**
     * Runs the pass. Batches move on a post id floor, not an OFFSET: drafting removes a product from the query.
     *
     * @param EligibleWalk $walk The walk the guards accepted.
     * @param bool $apply Whether to write; false lists only.
     * @param int|null $limit Stop after this many products, or null for no cap.
     *
     * @return ReconciliationResult The completed pass.
     */
    public function run(EligibleWalk $walk, bool $apply, ?int $limit): ReconciliationResult {

        $tally     = new DraftingTally();
        $truncated = false;

        while (true) {
            $batchSize = $this->batchSize($limit, $tally);

            if ($batchSize === 0) {
                // Asked rather than assumed: a drift that happens to equal the limit is not truncated.
                $truncated = $this->query->candidates($walk->runId, $walk->snapshotCursor, $tally->afterPost, 1) !== [];

                break;
            }

            $candidates = $this->query->candidates($walk->runId, $walk->snapshotCursor, $tally->afterPost, $batchSize);

            if ($candidates === []) {
                break;
            }

            $this->draftBatch($candidates, $apply, $tally);
        }

        return ReconciliationResult::completed(
            !$apply,
            $walk->runId,
            $walk->seen,
            $walk->expectedTotal,
            $tally->draftedIds,
            $tally->failed,
            $truncated
        );
    }

    /**
     * How many candidates the next round trip may resolve; zero once the limit is reached.
     *
     * @param int|null $limit The cap on the pass, or null for none.
     * @param DraftingTally $tally What the pass has done so far.
     *
     * @return int
     */
    private function batchSize(?int $limit, DraftingTally $tally): int {

        if ($limit === null) {
            return self::BATCH;
        }

        return max(0, min(self::BATCH, $limit - $tally->draftedCount()));
    }

    /**
     * Drafts one batch, or only records it on a dry run.
     *
     * @param list<array{post_id:int,canonical_id:int}> $candidates The batch.
     * @param bool $apply Whether to write.
     * @param DraftingTally $tally Where the outcome is counted.
     *
     * @return void
     */
    private function draftBatch(array $candidates, bool $apply, DraftingTally $tally): void {

        foreach ($candidates as $candidate) {
            $tally->advancePast($candidate['post_id']);

            if (!$apply) {
                $tally->recordDrafted($candidate['canonical_id']);

                continue;
            }

            if (!$this->drafter->draft($candidate['post_id'], $candidate['canonical_id'])) {
                $tally->recordFailure();

                continue;
            }

            $tally->recordDrafted($candidate['canonical_id']);
        }
    }
}
