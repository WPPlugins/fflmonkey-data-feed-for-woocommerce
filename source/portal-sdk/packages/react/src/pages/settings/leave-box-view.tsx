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

import { cancelRowText, endedRowText, type PlanRowKind } from './leave-box-model';
import type { SubscriptionState } from './use-subscription';

type LeaveBoxViewProps = {
    /** The box's title, or null when it holds no row and stays hidden. */
    heading: string | null;
    /** The plan's row, if any. */
    planRow: ReactNode;
    /** The row the page or its host adds: Disconnect, or Change connection. */
    children: ReactNode;
};

/**
 * The foot of the page: cancelling and leaving, side by side in one box.
 *
 * @param props The title, the plan's row and the leaving row.
 * @returns The box, hidden while it holds nothing.
 */
export function LeaveBoxView({ heading, planRow, children }: LeaveBoxViewProps) {
    return (
        <section className="account-box" aria-labelledby="account-box-title" hidden={heading === null}>
            <h3 id="account-box-title" className="account-box__title">{heading}</h3>
            <div className="account-box__rows">
                {planRow}
                {children}
            </div>
        </section>
    );
}

type PlanRowViewProps = {
    state: SubscriptionState;
    kind: PlanRowKind;
};

/**
 * The plan's row: Cancel subscription and what it does, or when a cancelled plan stops and the button that keeps it.
 *
 * @param props The plan's state, and which row it needs.
 * @returns The row, or nothing.
 */
export function PlanRowView({ state, kind }: PlanRowViewProps) {
    if (state.status !== 'ready' || kind === null) return null;

    if (kind === 'ended') {
        return (
            <div className="account-row">
                <div>
                    <p className="account-row__title">{t('Subscription cancelled')}</p>
                    <p className="account-row__text">{endedRowText(state.subscription)}</p>
                </div>
                <button type="button" className="button button-primary" disabled={state.isKeeping} onClick={() => void state.keepSubscription()}>
                    {state.isKeeping ? t('Keeping…') : t('Keep my subscription')}
                </button>
            </div>
        );
    }

    return (
        <div className="account-row">
            <div>
                <p className="account-row__title">{t('Cancel subscription')}</p>
                <p className="account-row__text">{cancelRowText(state.subscription, state.consequence)}</p>
            </div>
            <button type="button" className="button button-danger" disabled={state.isCancelling} onClick={() => void state.cancelSubscription()}>
                {state.isCancelling ? t('Cancelling…') : t('Cancel subscription')}
            </button>
        </div>
    );
}
