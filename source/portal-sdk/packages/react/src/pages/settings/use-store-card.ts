/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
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
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

import { feedMenuItems } from './feed-menu-model';
import { resumeStore } from './resume-store';
import { isImportLineShown, storeCardFacts, verdictDisplay } from './store-card-model';
import { useFeedCard } from './use-feed-card';
import { useStoreHealthPanel } from './use-store-health-panel';

/**
 * The This store card's state: the verdict with its button, one Pause or Resume for updates and the import together,
 * the facts list, the import's line, and More actions.
 *
 * @returns The verdict's state; whether the store or its import is paused, and the handlers; how much of the verdict
 *          shows; the facts; whether the import's line shows; the import's state; and the More actions entries.
 */
export function useStoreCard() {
    const health = useStoreHealthPanel();
    const feed = useFeedCard();
    const standingFeed = feed.status === 'ready' && !feed.isCatalogueRemoved ? feed : null;
    const sync = standingFeed?.sync ?? null;
    const isImportPaused = standingFeed?.importState === 'paused';

    return {
        health,
        pause: {
            isShown: health.health !== undefined,
            isPaused: health.isPaused || isImportPaused,
            onPause: () => void health.pauseUpdates(),
            onResume: () => void resumeStore(health.isPaused, health.resumeUpdates, feed),
        },
        verdictDisplay: verdictDisplay({ verdict: health.verdict, health: health.health }),
        facts: storeCardFacts({ verdict: health.verdict, health: health.health, sync, now: Date.now() }),
        isImportLineShown: isImportLineShown(sync, health.verdict),
        feed,
        menuItems: feedMenuItems(feed),
    };
}
