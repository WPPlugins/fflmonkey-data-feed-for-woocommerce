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
import { isImportLineShown, storeCardFacts, verdictDisplay } from './store-card-model';
import { isImportAction } from './store-health-model';
import { useFeedCard } from './use-feed-card';
import { useStoreHealthPanel } from './use-store-health-panel';

/**
 * The This store card's state: the verdict with its buttons, the facts list, and the import with its own buttons.
 *
 * @returns The verdict's state, with its action left to the import's buttons when it runs the import; how much of the
 *          verdict shows; the facts; whether the import's line shows; the import's state; and the More actions entries.
 */
export function useStoreCard() {
    const health = useStoreHealthPanel();
    const feed = useFeedCard();
    const sync = feed.status === 'ready' ? feed.sync : null;

    return {
        health: { ...health, isPrimaryShown: health.isPrimaryShown && !isImportAction(health.primary) },
        verdictDisplay: verdictDisplay({ verdict: health.verdict, health: health.health }),
        facts: storeCardFacts({ verdict: health.verdict, health: health.health, sync, now: Date.now() }),
        isImportLineShown: isImportLineShown(sync),
        feed,
        menuItems: feedMenuItems(feed),
    };
}
