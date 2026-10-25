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

import { useTriggerOptions } from '../../components/use-trigger-options';
import { useListPlace } from '../../shared/use-list-place';
import { useGetPricingRulesQuery } from './api';
import { useRuleActions } from './use-rule-actions';
import { useRuleDrag } from './use-rule-drag';
import { useRuleOrder } from './use-rule-order';

/**
 * The pricing rules list: the rules in their order, the drag, the switch and Delete on each row, and the place the merchant
 * left the list at for a rule, restored on the way back.
 *
 * @returns The list's state and handlers.
 */
export function usePricingRulesPage() {
    const { currentData, isFetching, isError, error } = useGetPricingRulesQuery();
    const actions = useRuleActions();
    const { ordered, move, saving: isReordering } = useRuleOrder(currentData?.rules);
    const drag = useRuleDrag(move);
    const options = useTriggerOptions();
    const listRef = useListPlace(currentData !== undefined);

    return {
        isLoading: isFetching && !currentData,
        isError,
        error,
        hasLoaded: currentData !== undefined,
        listRef,
        ordered,
        isReordering,
        move,
        drag,
        options,
        toggle: actions.toggle,
        remove: actions.remove,
    };
}
