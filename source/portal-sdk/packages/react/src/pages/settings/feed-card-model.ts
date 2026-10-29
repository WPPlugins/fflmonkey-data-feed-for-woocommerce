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

import type { StoreFacts } from '../../../../core/src/index';
import { t } from '../../i18n/index';
import type { ConfirmOptions } from '../../shared/confirm-dialog';

/** Which state the first import is in, as the card names them. */
export type ImportState = 'failed' | 'stalled' | 'running' | 'paused' | 'complete' | 'not-started';

/**
 * The question asked before re-importing a finished catalogue.
 *
 * @returns The confirmation to ask.
 */
export function recheckQuestion(): ConfirmOptions {
    return {
        title: t('Re-check every product?'),
        body: t('Every product is fetched again and written to your store. Your products stay on sale meanwhile. On a large store this takes a while.'),
        confirmLabel: t('Re-check'),
    };
}

/**
 * The question asked before forgetting the import's progress.
 *
 * @returns The confirmation to ask.
 */
export function forgetProgressQuestion(): ConfirmOptions {
    return {
        title: t('Forget import progress?'),
        body: t('The next import starts again from the first product. Your products are not changed.'),
        confirmLabel: t('Forget progress'),
    };
}

/**
 * The state of the first import, the first that applies winning.
 *
 * @param sync The store's own import facts.
 * @returns The state the card shows.
 */
export function importState(sync: StoreFacts['sync']): ImportState {
    if (sync.status === 'failed') return 'failed';
    if (sync.stalled) return 'stalled';
    if (sync.is_running) return 'running';
    if (sync.status === 'paused') return 'paused';
    if (sync.is_complete) return 'complete';

    return 'not-started';
}

/**
 * Whether the import waits to be resumed: paused, stuck, or stopped where it can pick up again.
 *
 * @param state The import's state.
 * @param sync The store's own import facts.
 * @returns True when resuming should resume the import too.
 */
export function needsImportResume(state: ImportState, sync: StoreFacts['sync']): boolean {
    return state === 'paused' || state === 'stalled' || (state === 'failed' && sync.can_resume);
}

/**
 * Whether the import stopped only because updates were paused: the backend's `sync_paused` refusal.
 *
 * @param sync The store's own import facts.
 * @returns True for a failed import whose last error is that refusal.
 */
export function isStoppedByPause(sync: StoreFacts['sync']): boolean {
    return sync.status === 'failed' && (sync.last_error ?? '').includes('sync_paused');
}

/**
 * Makes the plugin's zoneless `Y-m-d H:i:s` stamp an explicit UTC timestamp.
 *
 * @param stamp The stamp as the plugin writes it, or one that already carries a zone.
 * @returns An ISO timestamp with a zone.
 */
export function utc(stamp: string): string {
    return /[zZ]|[+-]\d\d:?\d\d$/.test(stamp) ? stamp : `${stamp.replace(' ', 'T')}Z`;
}
