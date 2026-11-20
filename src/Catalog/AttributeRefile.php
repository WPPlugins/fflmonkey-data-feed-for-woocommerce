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
use Fflmonkey\Feed\Catalog\Attributes\FilterList;
use Fflmonkey\Feed\Catalog\Attributes\AttributeLayout;
use Fflmonkey\Feed\Catalog\Attributes\FilterListStore;
use Fflmonkey\Feed\Catalog\Attributes\GlobalAttributes;
use Fflmonkey\Feed\Catalog\Attributes\AttributeRefileBatch;
use Fflmonkey\Feed\Catalog\Attributes\AttributeRefileGuard;
use Fflmonkey\Feed\Catalog\Attributes\AttributeRefileQueue;
use Fflmonkey\Feed\Catalog\Attributes\AttributeRefileState;
use Fflmonkey\Feed\Catalog\Attributes\AttributeRefileStops;

/**
 * Writes every imported product's attributes again when the heartbeat brings a new storefront filter list.
 */
final class AttributeRefile {

    public const HOOK = 'fflmonkey_feed_attribute_refile';

    public const GROUP = 'fflmonkey-feed';

    /** Products per batch: one `?ids=` request and up to 50 saves. */
    public const BATCH_SIZE = 50;

    /** What {@see decide()} and {@see decideAfterRead()} answer. */
    public const DECISION_ABSENT    = 'absent';
    public const DECISION_UNCHANGED = 'unchanged';
    public const DECISION_READ      = 'read';
    public const DECISION_ADOPT     = 'adopt';
    public const DECISION_REFILE    = 'refile';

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
     * @var FilterListStore
     */
    private $filters;

    /**
     * @readonly
     *
     * @var AttributeRefileState
     */
    private $state;

    /**
     * @readonly
     *
     * @var AttributeRefileQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var AttributeRefileGuard
     */
    private $guard;

    /**
     * @readonly
     *
     * @var AttributeRefileBatch
     */
    private $batch;

    /**
     * Wires the re-file.
     *
     * @param BackendClient $client The catalog read API.
     * @param Settings $settings This store's settings.
     * @param ProductWriter $writer Writes a product's attributes.
     * @param FilterListStore|null $filters The filter list kept, or a new store.
     * @param ProductMapper|null $mapper Reads a payload's attributes, or the default mapper.
     * @param int $batchSize Products per batch.
     */
    public function __construct(BackendClient $client, Settings $settings, ProductWriter $writer, ?FilterListStore $filters = null, ?ProductMapper $mapper = null, int $batchSize = self::BATCH_SIZE) {

        $this->client   = $client;
        $this->settings = $settings;
        $this->filters  = $filters ?? new FilterListStore();
        $this->state    = new AttributeRefileState();
        $this->queue    = new AttributeRefileQueue();
        $this->guard    = new AttributeRefileGuard($this->state, $this->queue);
        $this->batch    = new AttributeRefileBatch(
            $client,
            $settings,
            $writer,
            $mapper ?? new ProductMapper(),
            $this->filters,
            $this->state,
            $this->guard,
            $this->queue,
            new AttributeRefileStops($this->state, $this->queue),
            $batchSize
        );
    }

    /**
     * What a heartbeat's filter list version means for this store. Pure.
     *
     * @param string|null $applied The last version applied under this licence.
     * @param mixed $version The version the heartbeat brought.
     *
     * @return string `absent` (an older backend), `unchanged`, or `read` (read the list).
     */
    public static function decide(?string $applied, $version): string {

        if (!is_string($version) || $version === '') {
            return self::DECISION_ABSENT;
        }

        return $applied === $version ? self::DECISION_UNCHANGED : self::DECISION_READ;
    }

    /**
     * What a freshly read list means for this store. Pure.
     *
     * @param string|null $applied The last version applied under this licence.
     * @param FilterList $list The list read.
     * @param bool $hasPassUnderWay Whether a pass toward another list is running or stopped under this licence.
     *
     * @return string `absent`, `unchanged`, `adopt` (no filters, nothing applied, no pass under way: nothing to move) or `refile`.
     */
    public static function decideAfterRead(?string $applied, FilterList $list, bool $hasPassUnderWay): string {

        if (!$list->isKnown()) {
            return self::DECISION_ABSENT;
        }

        // Products the pass already rewrote carry its list.
        if ($hasPassUnderWay) {
            return self::DECISION_REFILE;
        }

        if ($applied === $list->version()) {
            return self::DECISION_UNCHANGED;
        }

        if ($applied === null && $list->slugs() === []) {
            return self::DECISION_ADOPT;
        }

        return self::DECISION_REFILE;
    }

    /**
     * Acts on the version a heartbeat brought, the plugin's layout folded in: reads the list when it moved, keeps it, and starts the pass, under the pass's lock.
     *
     * @param mixed $version The version.
     *
     * @return string What happened: `absent`, `unchanged`, `adopted`, `queued`, `pending`, `requeued` or `busy` (the lock was held).
     *
     * @throws BackendException When the list could not be read.
     */
    public function onHeartbeat($version): string {

        $version   = AttributeLayout::fold($version);
        $licenseId = $this->settings->licenseId();
        $applied   = $this->state->appliedVersion($licenseId);
        $decision  = self::decide($applied, $version);

        if ($decision !== self::DECISION_READ) {
            return $decision;
        }

        if ($this->state->isWorkingToward($this->state->load(), $licenseId, (string) $version)) {
            return $this->guard->locked(function (): string {

                return $this->continueToward($this->state->load());
            }) ?? 'busy';
        }

        $list = AttributeLayout::foldList($this->client->fetchFilterAttributes());

        return $this->guard->locked(function () use ($licenseId, $applied, $list): string {

            return $this->apply($licenseId, $applied, $list);
        }) ?? 'busy';
    }

    /**
     * Runs one bounded batch. The Action Scheduler entry point.
     *
     * @return void
     */
    public function runBatch(): void {

        $this->batch->run();
    }

    /**
     * The pass in progress, or the last one.
     *
     * @return array<string, mixed> The state, or an empty array.
     */
    public function state(): array {

        return $this->state->load();
    }

    /**
     * Keeps a list just read and starts the pass toward it, unless one already works toward it. Runs under the lock.
     *
     * @param string $licenseId This store's licence.
     * @param string|null $applied The last version applied under this licence.
     * @param FilterList $list The list read.
     *
     * @return string `absent`, `unchanged`, `adopted`, `queued`, `pending` or `requeued`.
     */
    private function apply(string $licenseId, ?string $applied, FilterList $list): string {

        $state = $this->state->load();

        if ($list->isKnown() && $this->state->isWorkingToward($state, $licenseId, $list->version())) {
            return $this->continueToward($state);
        }

        $this->filters->save($list);
        GlobalAttributes::flush();

        $decision = self::decideAfterRead($applied, $list, $this->state->hasPassUnderWay($state, $licenseId));

        if ($decision === self::DECISION_ABSENT || $decision === self::DECISION_UNCHANGED) {
            return $decision;
        }

        if ($decision === self::DECISION_ADOPT) {
            $this->state->recordApplied($licenseId, $list->version());

            return 'adopted';
        }

        $this->state->save($this->state->fresh($licenseId, $list->version()));
        $this->queue->queueNow();

        return 'queued';
    }

    /**
     * A pass toward this version exists: a stopped one is retried now, a running one is put back if its chain was lost.
     *
     * @param array<string, mixed> $state The pass.
     *
     * @return string `requeued` or `pending`.
     */
    private function continueToward(array $state): string {

        if (($state['status'] ?? null) === 'stopped') {
            $state['status']   = 'running';
            $state['reason']   = null;
            $state['attempts'] = 0;

            $this->state->save($state);
            $this->queue->queueNow();

            return 'requeued';
        }

        $this->queue->ensureQueued();

        return 'pending';
    }
}
