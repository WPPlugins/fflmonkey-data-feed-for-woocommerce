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

import { Clock, Lock } from 'lucide-react';

import { NewTabHint } from '../settings/new-tab-hint-view';
import { PaymentWaitView } from '../settings/payment-wait-view';
import type { FastBoundBillingReady } from '../settings/use-fastbound-billing';
import { isManaged, paymentStrip, planLine } from './plan-line-model';
import type { ScreenLink } from './use-screen-link';
import { t } from '../../i18n/index';

type PlanLineViewProps = {
    state: FastBoundBillingReady;
    manageLink: ScreenLink;
};

/**
 * The top of the subscribed tab: one quiet line with the plan and "Manage in Settings", or, while a payment is owed, Data
 * Feed's warning strip with Pay now; then the wait once Stripe's tab is open.
 *
 * @param props The add-on's state, and the link to Settings.
 * @returns The line or the strip.
 */
export function PlanLineView({ state, manageLink }: PlanLineViewProps) {
    const strip = paymentStrip(state.kind, state.subscription);
    const line = planLine(state.kind, state.subscription);

    return (
        <>
            {strip !== null && <PaymentStripView strip={strip} state={state} />}
            {line !== null && (
                <p className="content-description fb-plan-line">
                    {line}
                    {isManaged(state.kind) && manageLink.isShown && (
                        <>
                            {' '}
                            <a href={manageLink.href} onClick={manageLink.onClick}>
                                {t('Manage in Settings')}
                            </a>
                        </>
                    )}
                </p>
            )}
            <PaymentWaitView isWaiting={state.isWaiting} className="description fb-plan-line" />
        </>
    );
}

/**
 * Data Feed's warning strip, as its tabs show it when updates stop: the icon in a soft red circle, what is wrong, and
 * Pay now on Stripe's page in a new tab.
 *
 * @param props The strip's words, and the add-on's state.
 * @returns The strip.
 */
function PaymentStripView({ strip, state }: { strip: NonNullable<ReturnType<typeof paymentStrip>>; state: FastBoundBillingReady }) {
    const Icon = strip.icon === 'clock' ? Clock : Lock;
    const paymentUrl = state.subscription.payment_url;

    return (
        <div role="status" className="sync-warning">
            <span className="sync-warning__icon" aria-hidden="true">
                <Icon />
            </span>
            <div className="sync-warning__text">
                <p className="sync-warning__title">{strip.title}</p>
                <p className="sync-warning__words">{strip.words}</p>
            </div>
            {paymentUrl && (
                <div className="sync-warning__actions">
                    <a className="button button-primary" href={paymentUrl} target="_blank" rel="noopener noreferrer" onClick={state.startWaiting}>
                        {t('Pay now ↗')}
                        <NewTabHint />
                    </a>
                </div>
            )}
        </div>
    );
}
