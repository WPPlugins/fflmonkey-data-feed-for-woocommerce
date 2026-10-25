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

use Fflmonkey\Feed\Support\PluginLog;

/**
 * One bounded batch: the next page of products drafted and the progress recorded, then the next batch queued or the run ended.
 */
final class TeardownBatch {

    /**
     * @readonly
     *
     * @var TeardownPage
     */
    private $page;

    /**
     * @readonly
     *
     * @var ProductDrafter
     */
    private $drafter;

    /**
     * @readonly
     *
     * @var TeardownAuthorisation
     */
    private $authorisation;

    /**
     * @readonly
     *
     * @var TeardownProgress
     */
    private $progress;

    /**
     * @readonly
     *
     * @var TeardownQueue
     */
    private $queue;

    /**
     * @readonly
     *
     * @var int
     */
    private $batchSize;

    /**
     * Wires what a batch needs.
     *
     * @param TeardownPage $page The products still to draft.
     * @param ProductDrafter $drafter Drafts one product.
     * @param TeardownAuthorisation $authorisation Whether the merchant asked for the run.
     * @param TeardownProgress $progress The progress option.
     * @param TeardownQueue $queue The batch actions.
     * @param int $batchSize Products per batch.
     */
    public function __construct(
        TeardownPage $page,
        ProductDrafter $drafter,
        TeardownAuthorisation $authorisation,
        TeardownProgress $progress,
        TeardownQueue $queue,
        int $batchSize
    ) {

        $this->page          = $page;
        $this->drafter       = $drafter;
        $this->authorisation = $authorisation;
        $this->progress      = $progress;
        $this->queue         = $queue;
        $this->batchSize     = $batchSize;
    }

    /**
     * Runs the batch. An empty page ends the run; a page that drafted nothing stops it instead of queueing the same page again.
     *
     * @return void
     */
    public function run(): void {

        $postIds = $this->page->next($this->batchSize);

        if ($postIds === []) {
            $this->finish();

            return;
        }

        $draftedThisBatch = 0;

        foreach ($postIds as $postId) {
            $draftedThisBatch += $this->drafter->draft($postId) ? 1 : 0;
        }

        $this->progress->recordBatch($draftedThisBatch);

        if ($draftedThisBatch === 0) {
            $this->stop($postIds);

            return;
        }

        $this->queue->queueBatch();
    }

    /**
     * Ends the run after its last page. The merchant's request is cleared here, not when the run starts, so the next cancellation does not inherit it.
     *
     * @return void
     */
    private function finish(): void {

        $requested = $this->authorisation->isRequested();

        $this->progress->finish($requested);
        $this->authorisation->clearRequest();

        PluginLog::write('info', $requested
            ? 'Requested catalogue teardown complete: catalog drafted, CDN attachments removed.'
            : 'Cancellation teardown complete: catalog drafted, CDN attachments removed.');
    }

    /**
     * Stops the run: the same rows would be selected again, so another batch could never end it.
     *
     * @param list<int> $postIds The rows that could not be drafted.
     *
     * @return void
     */
    private function stop(array $postIds): void {

        PluginLog::write('error', sprintf(
            'Cancellation teardown stopped: none of %d plugin-owned product row(s) could be drafted '
                . '(ids %s). They are neither readable as WooCommerce products nor writable through '
                . 'wp_posts, so re-queueing would only repeat this batch forever. Needs a look by hand.',
            count($postIds),
            implode(', ', $postIds)
        ));
    }
}
