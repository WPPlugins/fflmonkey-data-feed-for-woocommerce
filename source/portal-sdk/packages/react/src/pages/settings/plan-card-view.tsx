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
import { LoadingStatus, SkeletonBar } from '../../shared/skeleton';

import type { BillingPlanOption } from './billing-api';
import { money, pricePerInterval } from './billing-format';
import { canCancelPlan } from './cancel-model';
import { offersPlans } from './free-access-model';
import { planLine, planPill } from './plan-card-model';
import type { PlanCardReady, PlanCardState } from './use-plan-card';

type PlanCardViewProps = {
    state: PlanCardState;
};

/**
 * The Plan card's markup, in its loading, failed and loaded states.
 *
 * @param props The card's state.
 * @returns The card.
 */
export function PlanCardView({ state }: PlanCardViewProps) {
    if (state.status === 'loading') {
        return <PlanCardSkeletonView />;
    }

    if (state.status === 'error') {
        return (
            <Card>
                <p className="sp-muted">
                    {t('Could not load your plan. Your store is unaffected: this card reads billing and changes nothing on its own.')}
                </p>
            </Card>
        );
    }

    return <PlanCardLoadedView {...state} />;
}

/**
 * The card while billing loads: the status pill and its sentence, then a row of buttons, as grey bars.
 *
 * @returns The card.
 */
function PlanCardSkeletonView() {
    return (
        <Card>
            <LoadingStatus label={t('Loading your plan…')} />
            <div className="sp-skeleton" aria-busy="true">
                <div className="sp-row" aria-hidden="true">
                    <SkeletonBar width={70} height={22} />
                    <SkeletonBar width={260} />
                </div>
                <div className="sp-row" aria-hidden="true">
                    <SkeletonBar width={140} height={30} />
                    <SkeletonBar width={210} height={30} />
                </div>
            </div>
        </Card>
    );
}

/**
 * The loaded card: a pill, a sentence, and buttons only for what applies. Every action is a button of the same size in
 * one row, cancelling included: Licences and invoices and Cancel plan were small text links, and the merchant asked for
 * them to look like the Manage button beside them.
 *
 * @param props The loaded state.
 * @returns The card.
 */
function PlanCardLoadedView({
    subscription,
    plans,
    arePlansConfigured,
    actions,
    plan,
    isPaymentFailing,
    isChoosing,
    note,
    isCancelling,
    accountLink,
    startChoosing,
    choosePlan,
    cancelPlan,
}: PlanCardReady) {
    const pill = planPill(subscription);
    const isSubscribable = offersPlans(subscription, plans.length);

    return (
        <Card>
            <div className="sp-row">
                <span className={`sp-pill sp-pill--${pill.tone}`}>{pill.label}</span>
                <span className="sp-muted">{planLine(subscription, arePlansConfigured)}</span>
            </div>

            {isSubscribable && plans.length > 1 && isChoosing && (
                <PlanChoice plans={plans} chosen={plan} onChoose={choosePlan} />
            )}

            <div className="sp-row">
                {isSubscribable && (plans.length > 1 && !isChoosing
                    ? (
                        <button type="button" className="button button-primary" onClick={startChoosing}>
                            {t('Choose a plan')}
                        </button>
                    )
                    : (
                        <form method="POST" action={actions.checkout_url} target="_blank" rel="noopener">
                            {plan && <input type="hidden" name="plan" value={plan} />}
                            <button type="submit" className="button button-primary">{t('Subscribe ↗')}</button>
                        </form>
                    ))}

                {subscription.can_manage && (
                    <form method="POST" action={actions.manage_url} target="_blank" rel="noopener">
                        <button type="submit" className={isPaymentFailing ? 'button button-primary' : 'button'}>
                            {t('Manage payment & invoices ↗')}
                        </button>
                    </form>
                )}

                <a className="button" href={accountLink.href} target="_blank" rel="noopener noreferrer" onClick={accountLink.openSignedIn}>
                    {t('Licences and invoices ↗')}
                </a>

                {canCancelPlan(subscription) && (
                    <button type="button" className="button" disabled={isCancelling} onClick={() => void cancelPlan()}>
                        {isCancelling ? t('Cancelling…') : t('Cancel plan…')}
                    </button>
                )}
            </div>

            {note && <p className="sp-muted">{note}</p>}
        </Card>
    );
}

/**
 * The card's frame and title.
 *
 * @param props The card's content.
 * @returns The titled section.
 */
function Card({ children }: { children: ReactNode }) {
    return (
        <section className="sp-card" aria-labelledby="sp-plan-title">
            <h4 id="sp-plan-title" className="sp-card-title">{t('Plan')}</h4>
            {children}
        </section>
    );
}

type PlanChoiceProps = {
    plans: BillingPlanOption[];
    chosen: string | null;
    onChoose: (slug: string) => void;
};

/**
 * Monthly or yearly, with the saving said.
 *
 * @param props The plans, the chosen slug and the choice handler.
 * @returns One radio per plan.
 */
function PlanChoice({ plans, chosen, onChoose }: PlanChoiceProps) {
    return (
        <fieldset className="sp-plans">
            <legend className="sp-vh">{t('Choose a plan')}</legend>
            {plans.map(option => (
                <label key={option.slug} className={option.slug === chosen ? 'sp-plan is-picked' : 'sp-plan'}>
                    <input type="radio" name="sp-plan" value={option.slug} checked={option.slug === chosen}
                        onChange={() => onChoose(option.slug)} />
                    <span>
                        <strong>{pricePerInterval(option.amount_cents, option.interval)}</strong>
                        {option.annual_saving_cents > 0 && (
                            <span className="sp-save">{t('Saves {amount} a year', { amount: money(option.annual_saving_cents) })}</span>
                        )}
                    </span>
                </label>
            ))}
        </fieldset>
    );
}
