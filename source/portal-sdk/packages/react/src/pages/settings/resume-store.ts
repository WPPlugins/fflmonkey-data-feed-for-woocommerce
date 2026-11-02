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

import { needsImportResume } from './feed-card-model';
import type { FeedCardState } from './use-feed-card';

/**
 * Resumes the store: updates first when they are paused, then the import when it waits to be resumed.
 * One notice says so: an import resumed after the updates speaks only when it fails.
 *
 * @param isUpdatesPaused Whether updates are paused.
 * @param resumeUpdates Asks, then resumes updates; answers whether they were resumed.
 * @param feed The import's state.
 * @returns Nothing once both are done.
 */
export async function resumeStore(isUpdatesPaused: boolean, resumeUpdates: () => Promise<boolean>, feed: FeedCardState): Promise<void> {
    const isResumed = isUpdatesPaused ? await resumeUpdates() : true;

    if (!isResumed || feed.status !== 'ready' || feed.isCatalogueRemoved || !feed.canRun('resume') || !needsImportResume(feed.importState, feed.sync)) return;

    if (isUpdatesPaused) {
        await feed.runQuietly('resume', t('Resume import'));

        return;
    }

    await feed.run('resume', t('Resume import'));
}
