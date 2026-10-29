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

import { msg, t } from '../../i18n/index';
import type { ConfirmOptions } from '../../shared/confirm-dialog';

import type { VerdictAction } from './verdict';

/** The setting that pauses updates to the store. */
export const PAUSE_KEY = 'is_target_woocommerce_enabled';

/** What the verdict's one button says, per action. */
export const VERDICT_LABEL: Record<'check-connection', string> = {
    'check-connection': msg('Check connection'),
};

/** The store action behind each verdict action the store itself runs. */
export const HOST_ACTION: Partial<Record<VerdictAction, string>> = {
    'check-connection': 'test',
};

/**
 * Whether the verdict's button is shown: always for ours, only when the store runs it for the store's, and never for
 * resuming updates, which the row's one Resume button does.
 *
 * @param primary The verdict's action, if any.
 * @param canRun Whether the store said it runs a given action.
 * @returns True when the button is rendered.
 */
export function isPrimaryShown(primary: VerdictAction | null, canRun: (action: string) => boolean): boolean {
    if (primary === null || primary === 'resume-updates') return false;
    if (primary === 'update-card') return true;

    return canRun(HOST_ACTION[primary] ?? '');
}

/**
 * The question asked before pausing or resuming updates.
 *
 * @param isPausing True to pause, false to resume.
 * @returns The confirmation to ask.
 */
export function pauseQuestion(isPausing: boolean): ConfirmOptions {
    if (isPausing) {
        return {
            title: t('Pause updates to your store?'),
            body: t('Prices and stock stop updating until you resume. Your products stay exactly as they are.'),
            confirmLabel: t('Pause updates'),
            icon: 'pause',
        };
    }

    return {
        title: t('Resume updates?'),
        body: t('Every price and stock level that changed while updates were paused is sent, so your store catches up.'),
        confirmLabel: t('Resume updates'),
    };
}
