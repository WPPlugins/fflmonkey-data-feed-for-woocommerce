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

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\BackendClient;
use Fflmonkey\Feed\Catalog\CategoryRefile;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\AttributeRefile;
use Fflmonkey\Feed\Catalog\BackendException;
use Fflmonkey\Feed\Sync\Catchup\ReplayEvents;
use Fflmonkey\Feed\Catalog\ImageLock\LockKeys;
use Fflmonkey\Feed\Sync\InitialSync\SyncState;
use Fflmonkey\Feed\Sync\RecoverOrphanedEvents;
use Fflmonkey\Feed\Sync\InitialSync\InitialSync;
use Fflmonkey\Feed\Admin\Dashboard\ProductCounts;
use Fflmonkey\Feed\Catalog\StoreCategoryReporter;
use Fflmonkey\Feed\Sync\InitialSync\SyncStateStore;

/**
 * The hourly check-in: finishes this store's own unfinished work, then compares it with the backend and closes the gap.
 */
final class Heartbeat {

    public const HOOK        = 'fflmonkey_feed_heartbeat';
    public const OPTION_LAST = 'fflmonkey_feed_last_heartbeat';

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * @readonly
     *
     * @var SyncStateStore
     */
    private $syncStateStore;

    /**
     * @readonly
     *
     * @var RecoverOrphanedEvents|null
     */
    private $recoverOrphanedEvents;

    /**
     * @readonly
     *
     * @var EventRetentionSweep
     */
    private $retentionSweep;

    /**
     * @readonly
     *
     * @var WalkStarter
     */
    private $walkStarter;

    /**
     * @readonly
     *
     * @var StoreProgress
     */
    private $storeProgress;

    /**
     * @readonly
     *
     * @var HeartbeatPayload
     */
    private $payload;

    /**
     * @readonly
     *
     * @var StoreCategoryReport
     */
    private $storeCategoryReport;

    /**
     * @readonly
     *
     * @var CategoryVersionCheck
     */
    private $categoryVersionCheck;

    /**
     * @readonly
     *
     * @var AttributeFilterCheck
     */
    private $attributeFilterCheck;

    /**
     * @readonly
     *
     * @var AutoCatchUp
     */
    private $autoCatchUp;

    /**
     * @readonly
     *
     * @var LicenseStatusCheck
     */
    private $licenseStatusCheck;

    /**
     * @readonly
     *
     * @var ResumedWalkCheckIn
     */
    private $resumedWalkCheckIn;

    /**
     * Wires the check-in. Each optional collaborator switches its step off when null.
     *
     * @param BackendClient $client Sends the check-in.
     * @param SyncStateStore $syncStateStore The walk's state.
     * @param ReplayEvents $replayEvents Replays the events the reply says this store missed.
     * @param RecoverOrphanedEvents|null $recoverOrphanedEvents Re-queues events a dead worker left unfinished.
     * @param InitialSync|null $initialSync The walk to start or restart.
     * @param StoreCategoryReporter|null $storeCategoryReporter Reports the store's own categories.
     * @param CategoryRefile|null $categoryRefile Acts on the reply's category version.
     * @param AttributeRefile|null $attributeRefile Acts on the reply's filter list version.
     */
    public function __construct(
        BackendClient $client,
        SyncStateStore $syncStateStore,
        ReplayEvents $replayEvents,
        ?RecoverOrphanedEvents $recoverOrphanedEvents = null,
        ?InitialSync $initialSync = null,
        ?StoreCategoryReporter $storeCategoryReporter = null,
        ?CategoryRefile $categoryRefile = null,
        ?AttributeRefile $attributeRefile = null
    ) {

        $this->client                = $client;
        $this->syncStateStore        = $syncStateStore;
        $this->recoverOrphanedEvents = $recoverOrphanedEvents;
        $this->retentionSweep        = new EventRetentionSweep();
        $this->walkStarter           = new WalkStarter($initialSync);
        $this->storeProgress         = new StoreProgress($syncStateStore);
        $this->payload               = new HeartbeatPayload(new Settings());
        $this->storeCategoryReport   = new StoreCategoryReport($storeCategoryReporter);
        $this->categoryVersionCheck  = new CategoryVersionCheck($categoryRefile);
        $this->attributeFilterCheck  = new AttributeFilterCheck($attributeRefile);
        $this->autoCatchUp           = new AutoCatchUp($replayEvents);
        $this->licenseStatusCheck    = new LicenseStatusCheck();
        $this->resumedWalkCheckIn    = new ResumedWalkCheckIn();
    }

    /**
     * Checks in: local recovery first, then the request, then whatever the reply calls for.
     *
     * @return array<string,mixed> The recorded result, as last() returns it.
     */
    public function send(): array {

        $recovered = $this->recoverOrphans();
        $this->retentionSweep->run();
        $walkRestarted = $this->walkStarter->restartIfStalled(time());

        $state    = $this->syncStateStore->load();
        $cursor   = $this->storeProgress->highestAppliedCursor();
        $payload  = $this->payload->build($state, $cursor, ProductCounts::read()['published']);
        $reported = $this->storeCategoryReport->send();

        try {
            $reply = new HeartbeatReply($this->client->sendHeartbeat($payload));
        } catch (BackendException $exception) {
            $reference = ErrorReference::shownFor($exception->status(), PluginLog::write('warning', 'Heartbeat failed: ' . $exception->getMessage(), $exception->reference()));

            return $this->remember(HeartbeatResult::failed($exception->getMessage(), $recovered, $reported, $reference));
        }

        $result = HeartbeatResult::succeeded(
            $cursor,
            $reply,
            $this->storeProgress->productCount(),
            $recovered,
            $walkRestarted,
            $reported
        );

        $result = $this->actOn($reply, $result, $state, $cursor);

        return $this->remember($this->resumedWalkCheckIn->run($result, $this->last(), $state, $this->syncStateStore->load(), function () use ($cursor): array {

            return $this->client->sendHeartbeat($this->payload->build($this->syncStateStore->load(), $cursor, ProductCounts::read()['published']));
        }));
    }

    /**
     * The last recorded result.
     *
     * @return array<string,mixed>|null Null until a check-in ran.
     */
    public function last(): ?array {

        $raw = get_option(self::OPTION_LAST, null);

        return is_array($raw) ? $raw : null;
    }

    /**
     * Puts the hourly event on WP-Cron.
     *
     * @return void
     */
    public static function schedule(): void {

        HeartbeatSchedule::schedule();
    }

    /**
     * Takes the hourly event off WP-Cron.
     *
     * @return void
     */
    public static function unschedule(): void {

        HeartbeatSchedule::unschedule();
    }

    /**
     * Does what the reply calls for: the licence status, the category and filter list versions, then a first walk or a catch-up.
     *
     * @param HeartbeatReply $reply The backend's answer.
     * @param array<string,mixed> $result The result so far.
     * @param SyncState $state The walk's state when the check-in began.
     * @param string $cursor The cursor this store reported.
     *
     * @return array<string,mixed> The result with what was done.
     */
    private function actOn(HeartbeatReply $reply, array $result, SyncState $state, string $cursor): array {

        (new LockKeys())->remember($reply->imageLock());
        $licenseCleared = $this->licenseStatusCheck->run($reply);

        if ($licenseCleared) {
            $result['license_cleared'] = true;
        }

        $categories = $this->categoryVersionCheck->run($reply);

        if ($categories !== null) {
            $result['categories'] = $categories;
        }

        $attributeFilters = $this->attributeFilterCheck->run($reply);

        if ($attributeFilters !== null) {
            $result['attribute_filters'] = $attributeFilters;
        }

        // A walk that starts now is the catch-up; replaying on top of it would race its writes.
        if ($this->walkStarter->startFirstIfDue($state, $reply->catalogTotal())) {
            $result['walk_started'] = true;

            return $result;
        }

        // So is a walk the end of a pause of updates just resumed.
        if ($this->walkStarter->resumeIfPauseEnded($state, $reply->isSyncPaused())) {
            $result['walk_resumed'] = true;

            return $result;
        }

        // So is a walk a failed read stopped, tried again now the backend has answered.
        if ($this->walkStarter->retryIfFailedTransiently($state, $reply->isSyncPaused())) {
            $result['walk_resumed'] = true;

            return $result;
        }

        // So is a walk the cleared licence state just restarted.
        if ($licenseCleared && $this->syncStateStore->load()->isRunning()) {
            return $result;
        }

        return array_merge($result, $this->autoCatchUp->run($reply->eventsBehind(), $cursor));
    }

    /**
     * Re-queues the events a dead worker left unfinished, before anything reads the cursor they already moved.
     *
     * @return int How many were re-queued.
     */
    private function recoverOrphans(): int {

        if ($this->recoverOrphanedEvents === null) {
            return 0;
        }

        return ($this->recoverOrphanedEvents)();
    }

    /**
     * Records the result for last() and the admin screens.
     *
     * @param array<string,mixed> $result The result.
     *
     * @return array<string,mixed> The same result.
     */
    private function remember(array $result): array {

        update_option(self::OPTION_LAST, $result, false);

        return $result;
    }
}
