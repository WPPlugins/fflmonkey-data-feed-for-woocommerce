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

import { useUnsavedChanges } from '../../shared/use-unsaved-changes';
import { useGetRestrictionCountsQuery, useGetRestrictionsQuery, type ProductRestriction } from './api';
import { countValue, describe, displayName, type ExclusionOptions, productCount } from './exclusion';
import { useDepartments } from './departments/use-departments';
import { useKeepOutOfStock } from './out-of-stock/use-keep-out-of-stock';
import { useDropShipOnly } from './drop-ship/use-drop-ship-only';
import { useDeleteExclusion } from './use-delete-exclusion';
import { useToggleExclusion } from './use-toggle-exclusion';
import { isExclusionsPath } from './paths';
import { useExclusionOptions } from './use-exclusion-options';
import { useRuleRoute } from './rule-modal/use-rule-route';
import { t, tn } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** One row of the list: the rule and the words shown for it. */
export type RestrictionRowData = {
    rule: ProductRestriction;
    name: string;
    isOnlyShow: boolean;
    description: string;
    countWords: string;
    isDeleting: boolean;
    isSwitching: boolean;
};

/**
 * The Exclusions tab: the department switches, the advanced exclusions in words with how many products each matches (the built-in
 * "Out of stock everywhere" first), the modal the address opens, and the question before leaving either with
 * changes not saved.
 *
 * @param isCreating True on the address of a new exclusion.
 * @returns The totals, the switches, the list's state, the rows and their tally, the way to them, the delete and the on/off toggle, the modal's route, and `onRuleDirtyChange` for the
 * modal to report unsaved changes to the guard.
 */
export function useRestrictionsPage(isCreating: boolean) {
    const { options } = useExclusionOptions();
    const { currentData, isError, error } = useGetRestrictionsQuery();
    const { currentData: counts } = useGetRestrictionCountsQuery();
    const { busyId, remove } = useDeleteExclusion();
    const switching = useToggleExclusion();
    const departments = useDepartments();
    const keepOutOfStock = useKeepOutOfStock();
    const dropShipOnly = useDropShipOnly();

    // The switches' own exclusion is shown as the switches, not as a rule, so the list waits until the switches say which it is.
    const rules = currentData && !departments.isLoading
        ? currentData.restrictions.filter(rule => rule.id !== departments.exclusionId)
        : undefined;
    const rule = useRuleRoute(rules, isCreating);
    const [isRuleDirty, setIsRuleDirty] = useState(false);

    // One guard for the screen, as a router keeps one: switches turned but not saved survive opening an exclusion over the
    // list, so only leaving the screen asks; an exclusion changed in the modal is lost by closing it too, so every move asks.
    useUnsavedChanges(departments.isDirty || isRuleDirty, pathname => !isRuleDirty && isExclusionsPath(pathname));

    const rows = (rules ?? []).map(rule => rowData(rule, options, counts?.counts[String(rule.id)], busyId, switching.busyId));
    const hasOutOfStockRule = keepOutOfStock.isAvailable;
    const hasDropShipRule = dropShipOnly.isAvailable;

    return {
        counts,
        departments,
        keepOutOfStock,
        dropShipOnly,
        isLoading: !isError && rules === undefined,
        isError,
        errorMessage: explainFailure(error, t('unknown error')),
        /** Loaded, and no advanced exclusion of the store's own: the add button moves into the box that says so. */
        hasNoOwnRules: rules !== undefined && rules.length === 0,
        /** Distributors are on but none of their products is here yet. */
        isWaitingForProducts: !departments.isLoading && !departments.isError && departments.departments.length === 0,
        hasCatalog: (counts?.catalog_total ?? 0) > 0,
        hasTable: rules !== undefined && (rules.length > 0 || hasOutOfStockRule || hasDropShipRule),
        hasOutOfStockRule,
        hasDropShipRule,
        rows,
        remove,
        toggle: switching.toggle,
        rule,
        /** The modal reports whether its exclusion has changes, for the screen's one guard. */
        onRuleDirtyChange: setIsRuleDirty,
    };
}

/**
 * The words one row shows.
 *
 * @param rule The rule.
 * @param options The names behind the ids.
 * @param count How many products it matches, once known.
 * @param busyId The rule being deleted, if any.
 * @param switchingId The rule being switched on or off, if any.
 * @returns The row.
 */
function rowData(rule: ProductRestriction, options: ExclusionOptions, count: number | undefined, busyId: number | null, switchingId: number | null): RestrictionRowData {
    const isOnlyShow = rule.restriction_type === 'only_show';

    return {
        rule,
        name: displayName(rule),
        isOnlyShow,
        description: describe(rule, options),
        countWords: countWords(count, isOnlyShow),
        isDeleting: busyId === rule.id,
        isSwitching: switchingId === rule.id,
    };
}

/**
 * How many products a rule matches, in words.
 *
 * @param count The number, or undefined while it is being counted.
 * @param isOnlyShow True for a rule that shows what it names rather than excluding it.
 * @returns "13 products", "13 products shown", or an ellipsis.
 */
function countWords(count: number | undefined, isOnlyShow: boolean): string {
    if (count === undefined) return '…';

    return isOnlyShow ? tn('{count} product shown', '{count} products shown', count, countValue(count)) : productCount(count);
}
