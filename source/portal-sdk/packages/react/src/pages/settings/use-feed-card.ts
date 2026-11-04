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
import { withStoreCounts } from '../../lib/import-figure';
import { useImportFigure } from '../../lib/use-import-figure';
import { useConfirm } from '../../shared/confirm-dialog';

import { forgetProgressQuestion, importState, recheckQuestion, type ImportState } from './feed-card-model';
import { importProgress } from './import-progress';
import { useStoreAction } from './use-store-action';

export type FeedCardReady = {
    status: 'ready';
    sync: StoreFacts['sync'];
    importState: ImportState;
    /** The merchant removed the catalogue and has not brought it back. */
    isCatalogueRemoved: boolean;
    progress: string;
    isWorking: boolean;
    busyAction: string | null;
    canRun: (action: string) => boolean;
    run: (action: string, label: string) => Promise<unknown>;
    runQuietly: (action: string, label: string) => Promise<unknown>;
    recheckEveryProduct: () => Promise<void>;
    forgetProgress: () => Promise<void>;
    bringProductsBack: () => Promise<unknown>;
};

export type FeedCardState = { status: 'waiting' } | { status: 'unavailable' } | FeedCardReady;

/**
 * The import card's state: how far the store's first import got, in the figures Home shows, and the controls that fit.
 *
 * @returns The card's state, read from the store or not.
 */
export function useFeedCard(): FeedCardState {
    const store = useStoreAction();
    const confirm = useConfirm();
    const { figure } = useImportFigure();

    if (store.status === 'waiting') {
        return { status: 'waiting' };
    }

    if (!store.isReady || !store.facts) {
        return { status: 'unavailable' };
    }

    const sync = withStoreCounts(store.facts.sync, figure);

    const recheckEveryProduct = async () => {
        const isConfirmed = await confirm(recheckQuestion());

        if (isConfirmed) await store.perform('start', t('Re-check'));
    };

    const forgetProgress = async () => {
        const isConfirmed = await confirm(forgetProgressQuestion());

        if (isConfirmed) await store.perform('reset', t('Forget import progress'));
    };

    return {
        status: 'ready',
        sync,
        importState: importState(sync),
        isCatalogueRemoved: store.facts.catalogue_removed === true,
        progress: importProgress(sync.imported, sync.total),
        isWorking: store.busyAction !== null,
        busyAction: store.busyAction,
        canRun: store.can,
        run: store.perform,
        runQuietly: store.performQuietly,
        recheckEveryProduct,
        forgetProgress,
        bringProductsBack: () => store.perform('start', t('Bring my products back')),
    };
}
