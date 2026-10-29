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

import { Pause, Play, PlugZap } from 'lucide-react';

import { t } from '../../i18n/index';

import type { VerdictDisplay } from './store-card-model';
import { VERDICT_LABEL } from './store-health-model';
import type { Verdict, VerdictAction } from './verdict';

type StoreVerdictViewProps = {
    verdict: Verdict;
    /** All of the verdict, its detail alone, or none of it on screen; a screen reader always has all of it. */
    display: VerdictDisplay;
};

/**
 * The verdict: a dot in its tone, the sentence, and what it rests on.
 *
 * @param props The verdict and how much of it shows.
 * @returns The verdict's region.
 */
export function StoreVerdictView({ verdict, display }: StoreVerdictViewProps) {
    return (
        <section className={`sp-health sp-health--${verdict.tone}${display === 'hidden' ? ' sp-vh' : ''}`} aria-labelledby="sp-health-title">
            <div className="sp-verdict" aria-live="polite">
                <h4 id="sp-health-title" className={display === 'sentence' ? 'sp-verdict-title' : 'sp-verdict-title sp-vh'}>
                    <span className="sp-dot" aria-hidden="true" />
                    {verdict.title}
                </h4>
                {verdict.detail !== '' && <p className="sp-verdict-detail">{verdict.detail}</p>}
            </div>
        </section>
    );
}

type StoreHealthActionsViewProps = {
    isWorking: boolean;
    busyAction: string | null;
    primary: VerdictAction | null;
    isPrimaryShown: boolean;
    manageUrl: string | undefined;
    onRun: (action: VerdictAction) => void;
    /** Whether the backend's store health answered, so the pause can be read. */
    isPauseShown: boolean;
    /** Whether updates or the import are paused. */
    isPaused: boolean;
    onPause: () => void;
    onResume: () => void;
};

/**
 * The row's buttons: the verdict's own one when it has one, then the store's state and the one button that pauses or
 * resumes updates and the import together.
 *
 * @param props The verdict's action, the pause, and the handlers.
 * @returns The buttons, for the row they share.
 */
export function StoreHealthActionsView({
    isWorking,
    busyAction,
    primary,
    isPrimaryShown,
    manageUrl,
    onRun,
    isPauseShown,
    isPaused,
    onPause,
    onResume,
}: StoreHealthActionsViewProps) {
    return (
        <>
            {isPrimaryShown && primary === 'update-card' && manageUrl && (
                <form method="POST" action={manageUrl} target="_blank" rel="noopener">
                    <button type="submit" className="button button-primary">{t('Update card ↗')}</button>
                </form>
            )}
            {isPrimaryShown && primary === 'check-connection' && (
                <button type="button" className="button button-primary" disabled={isWorking} onClick={() => onRun(primary)}>
                    <PlugZap className="button-icon" aria-hidden="true" />
                    {busyAction === 'test' ? t('Checking…') : t(VERDICT_LABEL[primary])}
                </button>
            )}
            {isPauseShown && (
                <>
                    <span className={isPaused ? 'sp-chip sp-chip--paused' : 'sp-chip sp-chip--running'}>
                        {isPaused ? t('Paused') : t('Running')}
                    </span>
                    {isPaused ? (
                        <button type="button" className="button button-primary" disabled={isWorking} onClick={onResume}>
                            <Play className="button-icon" aria-hidden="true" />
                            {t('Resume…')}
                        </button>
                    ) : (
                        <button type="button" className="button button-secondary" disabled={isWorking} onClick={onPause}>
                            <Pause className="button-icon" aria-hidden="true" />
                            {t('Pause…')}
                        </button>
                    )}
                </>
            )}
        </>
    );
}
