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

import type { Ref } from 'react';

import { t } from '../../i18n/index';

import { AccountRowView } from './account-row-view';
import { isPaymentOwed, keepRowText, cancelRowText, planCallout, planFacts, planRowKind, planStatus } from './fastbound-plan-model';
import { NewTabHint } from './new-tab-hint-view';
import { PaymentWaitView } from './payment-wait-view';
import { PlanHeaderView } from './plan-header-view';
import type { FastBoundBillingReady } from './use-fastbound-billing';

type FastBoundBillingViewProps = {
    state: FastBoundBillingReady;
    partRef: Ref<HTMLDivElement>;
    /** Whether the part was just landed on, and is lit for a moment. */
    isLit: boolean;
};

/**
 * FastBound's part of Settings, a copy of the plan above it: "Add-on", FastBound and its status, Pay now while a payment
 * is owed, the facts and the line the state needs, then Cancel FastBound or Keep FastBound in the Cancel box's frame.
 *
 * @param props The add-on's state, the part's ref, and whether it is lit.
 * @returns The part.
 */
export function FastBoundBillingView({ state, partRef, isLit }: FastBoundBillingViewProps) {
    const { kind, subscription } = state;
    const paymentUrl = isPaymentOwed(kind) ? subscription.payment_url : null;
    const row = planRowKind(subscription);

    return (
        <div ref={partRef} className={isLit ? 'account-part fb-settings-part is-landed' : 'account-part fb-settings-part'}>
            <PlanHeaderView
                kicker={t('Add-on')}
                name="FastBound"
                status={planStatus(kind, subscription)}
                actions={
                    paymentUrl && (
                        <a className="button button-primary" href={paymentUrl} target="_blank" rel="noopener noreferrer" onClick={state.startWaiting}>
                            {t('Pay now ↗')}
                            <NewTabHint />
                        </a>
                    )
                }
                facts={planFacts(kind, subscription)}
                callout={planCallout(kind, subscription)}
                note={<PaymentWaitView isWaiting={state.isWaiting} className="account-note" />}
            />
            {row !== null && (
                <div className="account-box__rows fb-settings-rows">
                    {row === 'ended' ? <KeepRowView state={state} /> : <CancelRowView state={state} />}
                </div>
            )}
        </div>
    );
}

/**
 * Cancel FastBound, which asks first, and what it does.
 *
 * @param props The add-on's state.
 * @returns The row.
 */
function CancelRowView({ state }: { state: FastBoundBillingReady }) {
    return (
        <AccountRowView
            title={t('Cancel FastBound')}
            text={cancelRowText()}
            action={
                <button type="button" className="button button-danger" disabled={state.isCanceling} onClick={() => void state.cancel()}>
                    {state.isCanceling ? t('Canceling…') : t('Cancel FastBound')}
                </button>
            }
        />
    );
}

/**
 * Keep FastBound, which takes a cancellation back in one click.
 *
 * @param props The add-on's state.
 * @returns The row.
 */
function KeepRowView({ state }: { state: FastBoundBillingReady }) {
    return (
        <AccountRowView
            title={t('Keep FastBound')}
            text={keepRowText()}
            action={
                <button type="button" className="button button-primary" disabled={state.isKeeping} onClick={() => void state.keep()}>
                    {state.isKeeping ? t('Keeping…') : t('Keep FastBound')}
                </button>
            }
        />
    );
}
