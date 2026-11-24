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

import { Check } from 'lucide-react';

import { NewTabHint } from '../settings/new-tab-hint-view';
import { PaymentWaitView } from '../settings/payment-wait-view';
import type { FastBoundBillingReady } from '../settings/use-fastbound-billing';
import { ADDON_ICON_URL } from './addon-icon';
import { PlanSwitchView } from './plan-switch-view';
import { offerLines, offerPrice, planSwitchChoices } from './subscription-model';
import { t } from '../../i18n/index';

type PlanOfferViewProps = {
    state: FastBoundBillingReady;
    /** How often the backend reads FastBound, for the card's first line. */
    syncEveryMinutes: number;
};

/**
 * The plan card, before subscribing or once it ended: the add-on on the cream half, the price, Monthly or Yearly and
 * Subscribe on the white one. Subscribe is a native form posted to Stripe in a new tab; while the licence cannot buy
 * the add-on, a sentence says why in its place.
 *
 * @param props The subscription's state, and how often the backend reads FastBound.
 * @returns The card.
 */
export function PlanOfferView({ state, syncEveryMinutes }: PlanOfferViewProps) {
    const price = offerPrice(state.subscription.prices, state.interval);

    return (
        <div className="gs-card">
            <div className="gs-card__product">
                <span className="gs-card__eyebrow">
                    <img src={ADDON_ICON_URL} alt="" />
                    FastBound
                </span>
                <span className="gs-card__title">FFL Monkey Inventory Sync for FastBound</span>
                <span className="gs-card__lead">{t('Keep the stock of your firearms on this website in step with your FastBound bound book.')}</span>
                <span className="gs-card__included">
                    {offerLines(syncEveryMinutes).map(line => (
                        <span key={line} className="gs-card__line">
                            <span className="gs-card__check">
                                <Check strokeWidth={3} aria-hidden="true" />
                            </span>
                            {line}
                        </span>
                    ))}
                </span>
            </div>
            <div className="gs-card__pay">
                <span className="gs-card__price">
                    <span className="gs-card__amount">{price.amount}</span>
                    <span className="gs-card__unit">{price.unit}</span>
                </span>
                {state.subscription.can_subscribe ? (
                    <SubscribeView state={state} />
                ) : (
                    <p className="gs-card__fine">{t("FastBound can be added once this website's Data Feed license is active.")}</p>
                )}
            </div>
        </div>
    );
}

/**
 * Monthly or Yearly, then Subscribe, then where the merchant pays and, once Stripe's tab is open, the wait.
 *
 * @param props The subscription's state.
 * @returns The choice, the form and its lines.
 */
function SubscribeView({ state }: { state: FastBoundBillingReady }) {
    return (
        <>
            <PlanSwitchView choices={planSwitchChoices(state.subscription.prices)} chosen={state.interval} onChoose={state.chooseInterval} />
            <form method="POST" action={state.checkoutUrl} target="_blank" rel="noopener" onSubmit={state.startWaiting}>
                <input type="hidden" name="interval" value={state.interval} />
                <button type="submit" className="gs-card__go">
                    {state.kind === 'ended' ? t('Subscribe again ↗') : t('Subscribe ↗')}
                    <NewTabHint />
                </button>
            </form>
            <p className="gs-card__fine">{t("You pay on Stripe's secure page, in a new tab.")}</p>
            <PaymentWaitView isWaiting={state.isWaiting} className="gs-card__fine" />
        </>
    );
}
