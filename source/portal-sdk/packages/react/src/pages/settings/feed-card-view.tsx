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

import type { ReactNode } from 'react';

import { t } from '../../i18n/index';

import { isStoppedByPause } from './feed-card-model';
import type { FeedCardReady, FeedCardState } from './use-feed-card';

type FeedCardViewProps = {
    state: FeedCardState;
    /** Whether the verdict above already says the import stopped, leaving only its error to show here. */
    isStopSaid: boolean;
};

/**
 * The import's line until it has finished: waiting on the store, an older plugin, or the import's state and its last
 * error. A finished import is said by This store's facts.
 *
 * @param props The import's state.
 * @returns The titled part.
 */
export function FeedLineView({ state, isStopSaid }: FeedCardViewProps) {
    if (state.status === 'waiting') {
        return (
            <Card>
                <p className="sp-muted">{t('Checking with your store…')}</p>
            </Card>
        );
    }

    if (state.status === 'unavailable') {
        return (
            <Card>
                <p className="sp-muted">
                    {t('Your store’s plugin is older than this screen, so its import cannot be shown here. Updating the plugin brings it here.')}
                </p>
            </Card>
        );
    }

    if (state.isCatalogueRemoved) {
        return <RemovedLine state={state} />;
    }

    return (
        <Card>
            {!(isStopSaid && state.importState === 'failed') && <p className="sp-line">{importLine(state)}</p>}
            {state.sync.status === 'failed' && state.sync.last_error !== null && !isStoppedByPause(state.sync) && (
                <pre className="conn-error">{state.sync.last_error}</pre>
            )}
        </Card>
    );
}

/**
 * The merchant's removal in one line, and the way back when the store can start an import.
 *
 * @param props The loaded state.
 * @returns The titled part.
 */
function RemovedLine({ state }: { state: FeedCardReady }) {
    return (
        <Card>
            <p className="sp-line">{t('You removed your products from the store. They stay off sale until you bring them back.')}</p>
            {state.canRun('start') && (
                <div className="sp-actions">
                    <button type="button" className="button button-primary" disabled={state.isWorking} onClick={() => void state.bringProductsBack()}>
                        {state.busyAction === 'start' ? t('Working…') : t('Bring my products back')}
                    </button>
                </div>
            )}
        </Card>
    );
}

/**
 * The import's state in one line, while it has not finished.
 *
 * @param props The loaded state.
 * @returns The line, or nothing once the import is complete.
 */
function importLine({ sync, importState, progress }: FeedCardReady): ReactNode {
    switch (importState) {
        case 'failed':
            return isStoppedByPause(sync)
                ? t('Your first import stopped at {progress} while updates were paused.', { progress })
                : t('Your first import stopped at {progress}.', { progress });
        case 'stalled':
            return t('Stuck at {progress}: no progress for over 15 minutes.', { progress });
        case 'running':
            return t('Importing: {progress} so far.', { progress });
        case 'paused':
            return t('Paused at {progress}.', { progress });
        case 'complete':
            return null;
        default:
            return t('Your first import has not started. It starts on its own within the hour.');
    }
}

/**
 * The import's frame and title.
 *
 * @param props The import's content.
 * @returns The titled section.
 */
function Card({ children }: { children: ReactNode }) {
    return (
        <section className="sp-card" aria-labelledby="sp-feed-title">
            <h4 id="sp-feed-title" className="sp-card-title">{t('Products from your feed')}</h4>
            {children}
        </section>
    );
}
