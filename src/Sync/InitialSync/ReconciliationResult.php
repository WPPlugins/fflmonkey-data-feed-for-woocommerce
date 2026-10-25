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

/**
 * The outcome of a reconciliation pass, with the numbers it was decided on. A refusal always carries its reason.
 */
final class ReconciliationResult {

    /**
     * @readonly
     *
     * @var bool
     */
    public $ran;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $refusal;

    /**
     * @readonly
     *
     * @var bool
     */
    public $dryRun;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $runId;

    /**
     * @readonly
     *
     * @var int
     */
    public $seen;

    /**
     * @readonly
     *
     * @var int
     */
    public $expectedTotal;

    /**
     * @readonly
     *
     * @var int
     */
    public $drafted;

    /**
     * @readonly
     *
     * @var int
     */
    public $failed;

    /**
     * Canonical ids drafted, or that would be.
     *
     * @readonly
     *
     * @var list<int>
     */
    public $draftedIds;

    /**
     * @readonly
     *
     * @var bool
     */
    public $truncated;

    /**
     * Builds a result; the named constructors say which kind.
     *
     * @param bool $ran Whether the pass got past the guards.
     * @param string|null $refusal Why it did not, or null.
     * @param bool $dryRun Whether it only reported.
     * @param string|null $runId The walk's run id, when known.
     * @param int $seen How many products the walk saw.
     * @param int $expectedTotal The visible total the backend reported.
     * @param int $drafted How many products were drafted, or would be.
     * @param int $failed How many could not be drafted.
     * @param list<int> $draftedIds Their canonical ids.
     * @param bool $truncated Whether the pass stopped at the requested limit with candidates left.
     */
    private function __construct(
        bool $ran,
        ?string $refusal,
        bool $dryRun,
        ?string $runId,
        int $seen,
        int $expectedTotal,
        int $drafted,
        int $failed,
        array $draftedIds,
        bool $truncated
    ) {

        $this->ran           = $ran;
        $this->refusal       = $refusal;
        $this->dryRun        = $dryRun;
        $this->runId         = $runId;
        $this->seen          = $seen;
        $this->expectedTotal = $expectedTotal;
        $this->drafted       = $drafted;
        $this->failed        = $failed;
        $this->draftedIds    = $draftedIds;
        $this->truncated     = $truncated;
    }

    /**
     * A pass a guard refused.
     *
     * @param string $why Which guard, and why.
     * @param string|null $runId The walk's run id, when the guard got that far.
     * @param int $seen How many products the walk saw, when counted.
     * @param int $expectedTotal The backend's total, when fetched.
     *
     * @return self
     */
    public static function refused(string $why, ?string $runId = null, int $seen = 0, int $expectedTotal = 0): self {

        return new self(false, $why, false, $runId, $seen, $expectedTotal, 0, 0, [], false);
    }

    /**
     * A pass that ran to the end.
     *
     * @param bool $dryRun Whether it only reported.
     * @param string $runId The walk's run id.
     * @param int $seen How many products the walk saw.
     * @param int $expectedTotal The backend's total.
     * @param list<int> $draftedIds The canonical ids drafted, or that would be.
     * @param int $failed How many could not be drafted.
     * @param bool $truncated Whether it stopped at the requested limit with candidates left.
     *
     * @return self
     */
    public static function completed(
        bool $dryRun,
        string $runId,
        int $seen,
        int $expectedTotal,
        array $draftedIds,
        int $failed,
        bool $truncated
    ): self {

        return new self(
            true,
            null,
            $dryRun,
            $runId,
            $seen,
            $expectedTotal,
            count($draftedIds),
            $failed,
            $draftedIds,
            $truncated
        );
    }

    /**
     * One line an operator can read in a log or a CLI.
     *
     * @return string
     */
    public function summary(): string {

        if (!$this->ran) {
            return 'Reconciliation refused: ' . (string) $this->refusal;
        }

        return sprintf(
            '%s %d product(s) the walk did not see (run %s saw %s of ~%s at the backend)%s%s.',
            $this->dryRun ? 'Would draft' : 'Drafted',
            $this->drafted,
            (string) $this->runId,
            number_format($this->seen),
            number_format($this->expectedTotal),
            $this->failed > 0 ? sprintf('; %d could not be drafted', $this->failed) : '',
            $this->truncated ? '; stopped at the requested limit' : ''
        );
    }

    /**
     * The shape stored in the option and printed by the CLI; the id list is capped at 200.
     *
     * @return array<string,mixed>
     */
    public function toArray(): array {

        return [
            'ran'            => $this->ran,
            'refusal'        => $this->refusal,
            'dry_run'        => $this->dryRun,
            'run_id'         => $this->runId,
            'seen'           => $this->seen,
            'expected_total' => $this->expectedTotal,
            'drafted'        => $this->drafted,
            'failed'         => $this->failed,
            'drafted_ids'    => array_slice($this->draftedIds, 0, 200),
            'truncated'      => $this->truncated,
            'at'             => gmdate('c'),
        ];
    }
}
