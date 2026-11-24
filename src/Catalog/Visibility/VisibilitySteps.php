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

namespace Fflmonkey\Feed\Catalog\Visibility;

use Throwable;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\Teardown\TeardownAuthorisation;

/**
 * Takes one step of the catalog visibility and records it: a hide or a restore chunk, the settling of a pass, or a page of term counts.
 */
final class VisibilitySteps {

    /** Products per transaction. */
    public const BATCH_SIZE = 1000;

    /**
     * @readonly
     *
     * @var VisibilityState
     */
    private $state;

    /**
     * @readonly
     *
     * @var HideBatch
     */
    private $hideBatch;

    /**
     * @readonly
     *
     * @var RestoreBatch
     */
    private $restoreBatch;

    /**
     * @readonly
     *
     * @var VisibilityCaches
     */
    private $caches;

    /**
     * @readonly
     *
     * @var TermCounts
     */
    private $termCounts;

    /**
     * Wires the batches, the caches and the counts.
     *
     * @param VisibilityState $state Where the visibility stands.
     * @param PluginProducts $products The plugin's products.
     */
    public function __construct(VisibilityState $state, PluginProducts $products) {

        $rows = new VisibilityRows();

        $this->state        = $state;
        $this->hideBatch    = new HideBatch($products, $rows);
        $this->restoreBatch = new RestoreBatch($products, $rows);
        $this->caches       = new VisibilityCaches();
        $this->termCounts   = new TermCounts();
    }

    /**
     * Takes one step.
     *
     * @param string $step One of VisibilityPlan's steps.
     * @param string|null $stop `suspended` or `canceled` while the licence is stopped, else null.
     *
     * @return bool True when another step may follow at once.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    public function take(string $step, ?string $stop): bool {

        switch ($step) {
            case VisibilityPlan::HIDE:
                return $this->hide((string) $stop);
            case VisibilityPlan::RESTORE:
                return $this->restore();
            case VisibilityPlan::SETTLE:
                return $stop !== null ? $this->settleHide() : $this->settleRestore();
            case VisibilityPlan::COUNT:
                return $this->count();
            default:
                return false;
        }
    }

    /**
     * Hides the next chunk and adds it to the stop's count.
     *
     * @param string $stop `suspended` or `canceled`.
     *
     * @return bool True when the chunk listed anything.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    private function hide(string $stop): bool {

        $now = gmdate('c');

        $this->state->save(StateChanges::hidingStarted($this->state->current(), $stop, $now));

        $chunk = $this->hideBatch->hide(self::BATCH_SIZE, $now);

        $this->caches->forgetPosts($chunk['hidden']);
        $this->state->save(StateChanges::hiddenAdded((array) $this->state->current(), count($chunk['hidden'])));

        return $chunk['listed'] > 0;
    }

    /**
     * Restores the next chunk: back on sale after a suspension, unless a removal the merchant asked for is still under way; marks only taken away otherwise.
     *
     * @return bool True when the chunk listed anything.
     *
     * @throws Throwable When the database refuses, after rolling the chunk back.
     */
    private function restore(): bool {

        $state        = StateChanges::restoringStarted($this->state->current(), gmdate('c'));
        $isPublishing = StateChanges::restorePublishes($state) && !(bool) get_option(TeardownAuthorisation::OPTION_REQUESTED, false);

        $this->state->save($state);

        $chunk = $this->restoreBatch->restore(self::BATCH_SIZE, $isPublishing);

        $this->caches->forgetPosts($chunk['listed']);
        $this->state->save(StateChanges::restoredAdded((array) $this->state->current(), count($chunk['published'])));

        return $chunk['listed'] !== [];
    }

    /**
     * Closes a hide pass: its phase, the caches, and the term counts made due.
     *
     * @return bool Always true: the counts follow.
     */
    private function settleHide(): bool {

        $state = StateChanges::settled($this->state->current(), VisibilityPlan::PHASE_HIDDEN, gmdate('c'));

        $this->state->save($state);
        $this->caches->afterPass();

        PluginLog::write('info', sprintf('Licence stopped: %d of FFL Monkey\'s products hidden from the website.', (int) ($state['hidden'] ?? 0)));

        return true;
    }

    /**
     * Closes a restore: its phase, the caches, and the term counts made due.
     *
     * @return bool Always true: the counts follow.
     */
    private function settleRestore(): bool {

        $state = StateChanges::settled($this->state->current(), VisibilityPlan::PHASE_RESTORED, gmdate('c'));

        $this->state->save($state);
        $this->caches->afterPass();

        PluginLog::write('info', sprintf('Licence active again: %d of FFL Monkey\'s products back on the website.', (int) ($state['restored'] ?? 0)));

        return true;
    }

    /**
     * Recounts the next page of product terms.
     *
     * @return bool True while pages remain.
     */
    private function count(): bool {

        $state       = $this->state->current();
        $lastCounted = $this->termCounts->recountAfter(StateChanges::countsAfter($state), TermCounts::PAGE);

        $this->state->save(StateChanges::counted((array) $state, $lastCounted));

        return $lastCounted !== null;
    }
}
