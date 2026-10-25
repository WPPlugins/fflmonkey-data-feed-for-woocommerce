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

import { useState } from 'react';

import { t } from '../../i18n/index';
import { dayOf } from '../../lib/time-ago';

import { useGetPortalBillingQuery } from './billing-api';
import {
    OUTCOMES,
    planDescription,
    planKnowledgeOf,
    type OfferedOutcomes,
    type Outcome,
} from './change-connection-options';
import { CANCELLABLE } from './plan-card-model';
import { useStoreAction } from './use-store-action';

/**
 * The open door's state: the outcome picked, what billing says about the plan, and the store's actions.
 *
 * @param offered Which outcomes the store said it can run.
 * @returns The picked outcome, the plan facts, and the reconnect and disconnect actions.
 */
export function useChangeConnectionDoor(offered: OfferedOutcomes) {
    const store = useStoreAction();
    const billing = useGetPortalBillingQuery();
    const firstOffered = OUTCOMES.find(outcome => offered[outcome]) ?? 'moved';
    const [outcome, setOutcome] = useState<Outcome>(firstOffered);

    const subscription = billing.currentData?.subscription;
    const billingStatus = subscription?.billing_status ?? null;
    const endsAt = subscription?.ends_at ?? null;

    return {
        outcome,
        pickOutcome: setOutcome,
        isBilled: billingStatus !== null && CANCELLABLE.has(billingStatus),
        isTrial: billingStatus === 'trialing',
        /** When a plan cancelled for the end of its period ends, as billing says; null while it renews. */
        endsAt,
        endsOn: endsAt ? dayOf(endsAt) : null,
        planKnowledge: planKnowledgeOf(subscription, billing.isError),
        planDescription: planDescription(subscription),
        busyAction: store.busyAction,
        isWorking: store.busyAction !== null,
        reconnect: () => store.perform('reconnect', t('Reconnect')),
        disconnect: () => store.perform('disconnect', t('Disconnect')),
    };
}
