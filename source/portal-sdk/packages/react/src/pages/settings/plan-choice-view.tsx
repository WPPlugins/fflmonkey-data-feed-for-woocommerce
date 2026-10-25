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

import { t } from '../../i18n/index';

import { planChoiceHeading, planChoices } from './account-header-model';
import { NewTabHint } from './new-tab-hint-view';
import type { SubscriptionReady } from './use-subscription';

/**
 * The plans to choose from when there are several, under their heading, then Subscribe, a form into a new tab carrying
 * the chosen plan.
 *
 * @param props The loaded plan state.
 * @returns The choice and the button.
 */
export function PlanChoiceView({ plans, plan, trialDays, actions, choosePlan }: SubscriptionReady) {
    const choices = planChoices(plans, trialDays);
    const heading = planChoiceHeading(choices.length);

    return (
        <>
            {choices.length === 1 && heading !== null && <p className="account-note account-note--lead">{heading}</p>}
            {choices.length > 1 && (
                <fieldset className="account-choose">
                    <legend className="account-choose__legend">{heading}</legend>
                    <div className="account-options">
                        {choices.map(choice => (
                            <label key={choice.slug} className="account-option">
                                <input type="radio" name="account-plan" value={choice.slug} checked={choice.slug === plan}
                                    onChange={() => choosePlan(choice.slug)} />
                                <span className="account-option__name">{choice.name}</span>
                                {choice.extras.length > 0 && <span className="account-option__extras">{choice.extras.join(' · ')}</span>}
                                <span className="account-option__price">{choice.price}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            )}
            <div className="account-subscribe">
                <form method="POST" action={actions.checkout_url} target="_blank" rel="noopener">
                    {plan && <input type="hidden" name="plan" value={plan} />}
                    <button type="submit" className="button button-primary">{t('Subscribe ↗')}<NewTabHint /></button>
                </form>
                <p className="account-fine">{t('You pay on Stripe\'s secure page, in a new tab.')}</p>
            </div>
        </>
    );
}
