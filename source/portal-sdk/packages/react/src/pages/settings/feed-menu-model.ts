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

import { t } from '../../i18n/index';
import type { MenuItem } from '../../shared/actions-menu-options';

import type { FeedCardState } from './use-feed-card';

/**
 * This store's More actions: restarting a stuck import, re-checking a finished catalogue and forgetting the import's
 * progress, which the merchant rarely needs. Re-checking and forgetting ask before they run.
 *
 * @param feed The import's state.
 * @returns The entries the store runs, none until it has been read.
 */
export function feedMenuItems(feed: FeedCardState): MenuItem[] {
    if (feed.status !== 'ready') return [];

    const { sync, importState, isCatalogueRemoved, isWorking, busyAction, canRun, run, recheckEveryProduct, forgetProgress } = feed;
    const items: MenuItem[] = [];

    if (!isCatalogueRemoved && (importState === 'stalled' || (importState === 'failed' && sync.can_resume)) && canRun('resume')) {
        items.push({
            key: 'restart',
            label: busyAction === 'resume' ? t('Working…') : t('Restart stuck import'),
            isDisabled: isWorking,
            onSelect: () => void run('resume', t('Restart')),
        });
    }

    if (!isCatalogueRemoved && importState === 'complete' && canRun('start')) {
        items.push({
            key: 'recheck',
            label: busyAction === 'start' ? t('Working…') : t('Re-check every product…'),
            isDisabled: isWorking,
            onSelect: () => void recheckEveryProduct(),
        });
    }

    if (canRun('reset') && sync.has_started) {
        items.push({
            key: 'forget',
            label: t('Forget import progress…'),
            isDisabled: isWorking,
            onSelect: () => void forgetProgress(),
        });
    }

    return items;
}
