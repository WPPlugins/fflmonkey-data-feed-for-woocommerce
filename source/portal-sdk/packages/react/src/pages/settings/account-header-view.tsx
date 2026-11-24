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

import { headerCallout, headerFacts, headerStatus, productName } from './account-header-model';
import { offersPlans } from './free-access-model';
import { InvoicesLinkView } from './invoices-link-view';
import { NewTabHint } from './new-tab-hint-view';
import { PlanChoiceView } from './plan-choice-view';
import { PlanHeaderView } from './plan-header-view';
import type { SubscriptionReady } from './use-subscription';

type AccountHeaderViewProps = {
    state: SubscriptionReady;
    /** Whether This store shows on the page; without it, the facts say the store is connected. */
    isStoreShown: boolean;
};

/**
 * The plan's header: the product and its status, the main button and the account's, then its facts, the plans to choose
 * from before subscribing, and what the last action said.
 *
 * @param props The loaded plan state, and whether This store shows.
 * @returns The header.
 */
export function AccountHeaderView({ state, isStoreShown }: AccountHeaderViewProps) {
    const { subscription, plans, arePlansConfigured, consequence, note, isConnected } = state;
    const isSubscribable = offersPlans(subscription, plans.length);

    return (
        <PlanHeaderView
            name={productName(subscription.product)}
            status={headerStatus(subscription)}
            actions={<HeaderActionsView state={state} isSubscribable={isSubscribable} />}
            facts={headerFacts(subscription, isConnected && !isStoreShown)}
            callout={headerCallout(subscription, consequence)}
            note={note && <p className="account-note" role="status">{note}</p>}
        >
            {!arePlansConfigured && (
                <p className="account-note account-note--lead">{t('Licences are free during the beta: there is no plan to subscribe to yet.')}</p>
            )}

            {isSubscribable && <PlanChoiceView {...state} />}
        </PlanHeaderView>
    );
}

/**
 * Manage payment, the main button while nothing is to be bought, then the account's own button.
 *
 * @param props The loaded plan state, and whether Subscribe is offered below.
 * @returns The buttons.
 */
function HeaderActionsView({ state, isSubscribable }: { state: SubscriptionReady; isSubscribable: boolean }) {
    const { subscription, actions, accountLink } = state;

    return (
        <>
            {subscription.can_manage && (
                <form method="POST" action={actions.manage_url} target="_blank" rel="noopener">
                    <button type="submit" className={isSubscribable ? 'button button-secondary' : 'button button-primary'}>
                        {t('Manage payment & invoices ↗')}
                        <NewTabHint />
                    </button>
                </form>
            )}
            <InvoicesLinkView link={accountLink} />
        </>
    );
}
