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

import type { FeedCardReady, FeedCardState } from './use-feed-card';

type FeedCardViewProps = {
    state: FeedCardState;
};

/**
 * The import's line until it has finished: waiting on the store, an older plugin, or the import's state and its last
 * error. A finished import is said by This store's facts.
 *
 * @param props The import's state.
 * @returns The titled part.
 */
export function FeedLineView({ state }: FeedCardViewProps) {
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

    return (
        <Card>
            <p className="sp-line">{importParts(state).line}</p>
            {state.sync.status === 'failed' && state.sync.last_error !== null && (
                <pre className="conn-error">{state.sync.last_error}</pre>
            )}
        </Card>
    );
}

/**
 * The import's buttons that fit its state, while it has not finished; re-checking and forgetting are under More actions.
 *
 * @param props The import's state.
 * @returns The buttons, for the row they share, or nothing until the store is read.
 */
export function FeedControlsView({ state }: FeedCardViewProps) {
    if (state.status !== 'ready') return null;

    return <>{importParts(state).controls}</>;
}

/**
 * The import's state in one line, and the controls that fit it.
 *
 * @param props The loaded state.
 * @returns The line and the controls.
 */
function importParts({
    sync,
    importState,
    progress,
    isWorking,
    busyAction,
    canRun,
    run,
}: FeedCardReady): { line: ReactNode; controls: ReactNode } {
    const button = (action: string, label: string, isPrimary = false) =>
        canRun(action) && (
            <button
                type="button"
                className={isPrimary ? 'button button-primary' : 'button button-secondary'}
                disabled={isWorking}
                onClick={() => void run(action, label)}
            >
                {busyAction === action ? t('Working…') : label}
            </button>
        );

    let line: ReactNode;
    let controls: ReactNode;

    switch (importState) {
        case 'failed':
            line = t('Your first import stopped at {progress}.', { progress });
            controls = sync.can_resume && button('resume', t('Resume import'), true);
            break;
        case 'stalled':
            line = t('Stuck at {progress}: no progress for over 15 minutes.', { progress });
            controls = <>{button('resume', t('Restart stuck import'), true)}{button('pause', t('Pause import'))}</>;
            break;
        case 'running':
            line = t('Importing: {progress} so far.', { progress });
            controls = button('pause', t('Pause import'));
            break;
        case 'paused':
            line = t('Paused at {progress}.', { progress });
            controls = button('resume', t('Resume import'), true);
            break;
        case 'complete':
            line = null;
            controls = null;
            break;
        default:
            line = t('Your first import has not started. It starts on its own within the hour.');
            controls = button('start', t('Start first import'), true);
    }

    return { line, controls };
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
