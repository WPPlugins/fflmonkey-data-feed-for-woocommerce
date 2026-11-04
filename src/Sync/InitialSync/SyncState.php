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
 * The catalog walk's state machine, an immutable value: every transition takes the time as an argument and reads no clock.
 */
final class SyncState {

    /**
     * @readonly
     *
     * @var string
     */
    public $status;

    /**
     * The keyset cursor for the next page, passed back verbatim.
     *
     * @readonly
     *
     * @var int
     */
    public $cursor;

    /**
     * The identity of this walk, minted by start and carried through every other transition.
     *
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
    public $imported;

    /**
     * Approximate: the visible set shifts mid-walk.
     *
     * @readonly
     *
     * @var int
     */
    public $total;

    /**
     * @readonly
     *
     * @var int
     */
    public $pagesDone;

    /**
     * The outbox id the first page's data reflects; every walked product carries it, and the replay starts from it.
     *
     * @readonly
     *
     * @var string|null
     */
    public $snapshotCursor;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $startedAt;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $lastPageAt;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $finishedAt;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $lastError;

    /**
     * Whether the walk failed on a read that may well work next time: a network failure, a 5xx or a 429.
     *
     * @readonly
     *
     * @var bool
     */
    public $failedTransiently;

    /**
     * Products per page; each restart after a stall halves it, and it stays that size for the rest of the walk.
     *
     * @readonly
     *
     * @var int
     */
    public $pageSize;

    /**
     * How many times the check-in restarted the walk since its last finished page.
     *
     * @readonly
     *
     * @var int
     */
    public $restartsSincePage;

    public const IDLE     = 'idle';
    public const RUNNING  = 'running';
    public const PAUSED   = 'paused';
    public const COMPLETE = 'complete';
    public const FAILED   = 'failed';

    /** Products per page: a page is a page of `WC_Product::save()` calls. */
    public const FULL_PAGE = 50;

    /** Restarts with no finished page before the walk counts as failed. */
    public const MAX_RESTARTS = 3;

    /**
     * @param string $status One of the five statuses.
     * @param int $cursor The next page's cursor.
     * @param string|null $runId The walk's identity, or null before the first start.
     * @param int $imported The products written so far.
     * @param int $total The approximate catalog size.
     * @param int $pagesDone The pages completed.
     * @param string|null $snapshotCursor The first page's outbox id, or null.
     * @param string|null $startedAt When the walk started.
     * @param string|null $lastPageAt When the last page completed.
     * @param string|null $finishedAt When the walk completed or failed.
     * @param string|null $lastError Why the walk failed.
     * @param bool $failedTransiently Whether that failure may well not repeat.
     * @param int $pageSize Products per page.
     * @param int $restartsSincePage Restarts since the last finished page.
     */
    private function __construct(
        string $status,
        int $cursor,
        ?string $runId,
        int $imported,
        int $total,
        int $pagesDone,
        ?string $snapshotCursor,
        ?string $startedAt,
        ?string $lastPageAt,
        ?string $finishedAt,
        ?string $lastError,
        bool $failedTransiently = false,
        int $pageSize = self::FULL_PAGE,
        int $restartsSincePage = 0
    ) {

        $this->status            = $status;
        $this->cursor            = $cursor;
        $this->runId             = $runId;
        $this->imported          = $imported;
        $this->total             = $total;
        $this->pagesDone         = $pagesDone;
        $this->snapshotCursor    = $snapshotCursor;
        $this->startedAt         = $startedAt;
        $this->lastPageAt        = $lastPageAt;
        $this->finishedAt        = $finishedAt;
        $this->lastError         = $lastError;
        $this->failedTransiently = $failedTransiently;
        $this->pageSize          = $pageSize;
        $this->restartsSincePage = $restartsSincePage;
    }

    /**
     * The state of a store that has never walked.
     *
     * @return self The idle state.
     */
    public static function idle(): self {

        return new self(self::IDLE, 0, null, 0, 0, 0, null, null, null, null, null);
    }

    /**
     * The state as {@see toArray()} stored it, with a default for every missing or corrupt field.
     *
     * @param array<string,mixed> $raw The stored array.
     *
     * @return self The state.
     */
    public static function fromArray(array $raw): self {

        return new self(
            SyncStateFields::status($raw),
            SyncStateFields::count($raw, 'cursor'),
            SyncStateFields::text($raw, 'run_id'),
            SyncStateFields::count($raw, 'imported'),
            SyncStateFields::count($raw, 'total'),
            SyncStateFields::count($raw, 'pages_done'),
            SyncStateFields::text($raw, 'snapshot_cursor'),
            SyncStateFields::text($raw, 'started_at'),
            SyncStateFields::text($raw, 'last_page_at'),
            SyncStateFields::text($raw, 'finished_at'),
            SyncStateFields::text($raw, 'last_error'),
            ($raw['failed_transiently'] ?? false) === true,
            SyncStateFields::pageSize($raw),
            SyncStateFields::count($raw, 'restarts_since_page')
        );
    }

    /**
     * The state as it is stored.
     *
     * @return array<string,mixed> Every field by its stored key.
     */
    public function toArray(): array {

        return [
            'status'              => $this->status,
            'cursor'              => $this->cursor,
            'run_id'              => $this->runId,
            'imported'            => $this->imported,
            'total'               => $this->total,
            'pages_done'          => $this->pagesDone,
            'snapshot_cursor'     => $this->snapshotCursor,
            'started_at'          => $this->startedAt,
            'last_page_at'        => $this->lastPageAt,
            'finished_at'         => $this->finishedAt,
            'last_error'          => $this->lastError,
            'failed_transiently'  => $this->failedTransiently,
            'page_size'           => $this->pageSize,
            'restarts_since_page' => $this->restartsSincePage,
        ];
    }

    /**
     * A fresh walk, discarding the previous run; the only transition that mints a run id.
     *
     * @param string $now The current time.
     * @param string $runId The new walk's identity.
     *
     * @return self The running state at cursor 0.
     */
    public function start(string $now, string $runId): self {

        return new self(self::RUNNING, 0, $runId, 0, 0, 0, null, $now, null, null, null);
    }

    /**
     * A completed page recorded: the status is carried, not set, so a page finishing after Pause does not un-pause the walk.
     *
     * @param int $nextCursor The cursor for the next page.
     * @param int $importedThisPage The products written on this page.
     * @param int $total The approximate catalog size this page reported.
     * @param string|null $snapshotCursor The page's snapshot cursor; kept only when the walk has none yet.
     * @param string $now The current time.
     *
     * @return self The state with the page counted.
     */
    public function withPage(
        int $nextCursor,
        int $importedThisPage,
        int $total,
        ?string $snapshotCursor,
        string $now
    ): self {

        return $this->with([
            'cursor'              => max(0, $nextCursor),
            'imported'            => $this->imported + max(0, $importedThisPage),
            'total'               => max(0, $total),
            'pages_done'          => $this->pagesDone + 1,
            'snapshot_cursor'     => $this->snapshotCursor ?? $snapshotCursor,
            'started_at'          => $this->startedAt ?? $now,
            'last_page_at'        => $now,
            'finished_at'         => null,
            'last_error'          => null,
            'failed_transiently'  => false,
            'restarts_since_page' => 0,
        ]);
    }

    /**
     * The walk finished.
     *
     * @param string $now The current time.
     *
     * @return self The complete state.
     */
    public function complete(string $now): self {

        return $this->with([
            'status'             => self::COMPLETE,
            'finished_at'        => $now,
            'last_error'         => null,
            'failed_transiently' => false,
        ]);
    }

    /**
     * The walk paused, keeping its cursor; anything but a running walk is left as it is.
     *
     * @return self The paused state, or this one.
     */
    public function pause(): self {

        if ($this->status !== self::RUNNING) {
            return $this;
        }

        return $this->with(['status' => self::PAUSED]);
    }

    /**
     * The walk running again from its saved cursor: from paused, from failed, and from running (a crash leaves it saying so).
     *
     * @return self The running state, or this one when the walk is complete.
     */
    public function resume(): self {

        if ($this->status === self::COMPLETE) {
            return $this;
        }

        return $this->with([
            'status'              => self::RUNNING,
            'finished_at'         => null,
            'last_error'          => null,
            'failed_transiently'  => false,
            'restarts_since_page' => 0,
        ]);
    }

    /**
     * Whether the check-in may restart this walk again, rather than call it failed.
     *
     * @return bool True while it has had fewer than the allowed restarts since its last finished page.
     */
    public function canRestartAfterStall(): bool {

        return $this->restartsSincePage < self::MAX_RESTARTS;
    }

    /**
     * The walk restarted after a stall, from its saved cursor, with half the products per page.
     *
     * @return self The state with the restart counted.
     */
    public function restartedAfterStall(): self {

        return $this->with([
            'page_size'           => max(1, intdiv($this->pageSize, 2)),
            'restarts_since_page' => $this->restartsSincePage + 1,
        ]);
    }

    /**
     * The walk failed, keeping its cursor so it can resume.
     *
     * @param string $error What went wrong.
     * @param string $now The current time.
     * @param bool $isTransient Whether the failure may well not repeat, so the check-in tries again.
     *
     * @return self The failed state.
     */
    public function fail(string $error, string $now, bool $isTransient = false): self {

        return $this->with([
            'status'             => self::FAILED,
            'finished_at'        => $now,
            'last_error'         => $error,
            'failed_transiently' => $isTransient,
        ]);
    }

    /**
     * Whether the walk stopped on a failure the next check-in should simply try again.
     *
     * @return bool True for a failed walk whose failure may well not repeat.
     */
    public function canRetryByItself(): bool {

        return $this->status === self::FAILED && $this->failedTransiently;
    }

    /**
     * Whether the walk failed only because the backend refused it while updates were paused.
     *
     * @return bool True for a failed walk whose last error is the `sync_paused` refusal.
     */
    public function wasStoppedByPause(): bool {

        return $this->status === self::FAILED && strpos((string) $this->lastError, 'sync_paused') !== false;
    }

    /**
     * Whether the walk is running.
     *
     * @return bool True for `running`.
     */
    public function isRunning(): bool {

        return $this->status === self::RUNNING;
    }

    /**
     * Whether a running walk still has this product ahead of it. Its pages go up in product id, starting past the saved cursor.
     *
     * @param int $productId The canonical product id.
     *
     * @return bool True when the walk is running and the id is past its cursor.
     */
    public function willReach(int $productId): bool {

        return $this->isRunning() && $productId > $this->cursor;
    }

    /**
     * Whether the walk is paused.
     *
     * @return bool True for `paused`.
     */
    public function isPaused(): bool {

        return $this->status === self::PAUSED;
    }

    /**
     * Whether the walk is complete.
     *
     * @return bool True for `complete`.
     */
    public function isComplete(): bool {

        return $this->status === self::COMPLETE;
    }

    /**
     * Whether the walk can resume from its saved cursor.
     *
     * @return bool True for `running`, `paused` and `failed`.
     */
    public function canResume(): bool {

        return in_array($this->status, [self::RUNNING, self::PAUSED, self::FAILED], true);
    }

    /**
     * Whether a walk has ever started.
     *
     * @return bool True for anything but `idle`.
     */
    public function hasStarted(): bool {

        return $this->status !== self::IDLE;
    }

    /**
     * Progress as a percentage, capped at 100; the status says "done", not this number.
     *
     * @return int|null 0 to 100, or null while the total is unknown.
     */
    public function progressPercent(): ?int {

        if ($this->total <= 0) {
            return null;
        }

        return (int) min(100, floor(($this->imported / $this->total) * 100));
    }

    /**
     * Whether a running walk has gone quiet, measured from its last page, or from its start when no page has finished.
     *
     * @param int $nowUnix The current Unix time.
     * @param int $toleranceSeconds How long a running walk may go without a page.
     *
     * @return bool True when running and quiet for longer than the tolerance.
     */
    public function looksStalled(int $nowUnix, int $toleranceSeconds = 900): bool {

        $measuredFrom = $this->lastPageAt ?? $this->startedAt;

        if (!$this->isRunning() || $measuredFrom === null) {
            return false;
        }

        $measuredFromUnix = strtotime($measuredFrom);

        return $measuredFromUnix !== false && ($nowUnix - $measuredFromUnix) > $toleranceSeconds;
    }

    /**
     * A copy with some fields replaced.
     *
     * @param array<string,mixed> $changes The fields to replace, by their stored key.
     *
     * @return self The new state.
     */
    private function with(array $changes): self {

        $fields = array_replace($this->toArray(), $changes);

        return new self(
            $fields['status'],
            $fields['cursor'],
            $fields['run_id'],
            $fields['imported'],
            $fields['total'],
            $fields['pages_done'],
            $fields['snapshot_cursor'],
            $fields['started_at'],
            $fields['last_page_at'],
            $fields['finished_at'],
            $fields['last_error'],
            $fields['failed_transiently'],
            $fields['page_size'],
            $fields['restarts_since_page']
        );
    }
}
