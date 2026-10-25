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

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
    useReorderPricingRulesMutation,
    type PricingRule,
} from './api';
import { failureMessage } from './request-failure';
import { t } from '../../i18n/index';

/**
 * The list's order: a move shows at once and the whole permutation goes to the reorder endpoint; a refusal snaps back.
 *
 * @param rules The rules as the server lists them, or undefined before the first load.
 * @returns The rules in their shown order, a move, and whether a reorder is in flight.
 */
export function useRuleOrder(rules: PricingRule[] | undefined) {
    const [reorder, { isLoading: saving }] = useReorderPricingRulesMutation();

    /** Null follows the server; otherwise an optimistic order awaiting its response. */
    const [optimistic, setOptimistic] = useState<PricingRule[] | null>(null);

    const serverKey = (rules ?? []).map(rule => rule.id).join(',');
    const lastServerKey = useRef(serverKey);
    useEffect(() => {
        if (lastServerKey.current !== serverKey) {
            lastServerKey.current = serverKey;
            setOptimistic(null);
        }
    }, [serverKey]);

    const ordered = optimistic ?? rules ?? [];

    const commit = async (next: PricingRule[]) => {
        const previous = optimistic;
        setOptimistic(next);

        try {
            await reorder({ orderedIds: next.map(rule => rule.id) }).unwrap();
            toast.success(t('Rule order saved. Your prices are being recalculated.'));
        } catch (caught) {
            setOptimistic(previous);
            toast.error(failureMessage(caught, 'Could not save the new order'));
        }
    };

    /**
     * Move the rule at `from` to sit at `to`. No-ops on an unchanged or impossible position.
     *
     * @param from The position the rule is at.
     * @param to The position it should take.
     */
    const move = (from: number, to: number) => {
        if (from === to || from < 0 || to < 0 || from >= ordered.length || to >= ordered.length) {
            return;
        }
        const next = [...ordered];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        void commit(next);
    };

    return { ordered, move, saving };
}
