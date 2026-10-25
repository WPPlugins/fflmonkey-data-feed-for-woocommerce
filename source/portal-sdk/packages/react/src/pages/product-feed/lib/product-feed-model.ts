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

import { msg, t } from '../../../i18n/index';
import type { PricingRule } from '../../pricing-rules/api';
import type { ProductFeedFilters, SortColumn } from '../api';
import { countActiveFilters } from '../url-state';
import type { PricingRuleOption } from './filters-panel-model';

/** What an empty table says: no distributor connected, nothing in the store, nothing matching, or nothing in the slice. */
export type EmptyState = 'no_distributors' | 'nothing_in_store' | 'no_match' | 'nothing_carried';

/**
 * Which empty state a list with no rows shows, the first that applies. No distributor comes first whatever the filters,
 * because nothing else on the page can fill the list. The visibility slice is not a filter here: an empty slice has no
 * filter to clear, and calling it one sent "Browse the full catalogue" to "Clear filters" and back.
 *
 * @param state.distributorCount How many distributors the licence has, or undefined while the licence loads.
 * @param state.filters The filters in effect.
 * @returns The empty state.
 */
export function emptyStateFor({ distributorCount, filters }: {
    distributorCount: number | undefined;
    filters: ProductFeedFilters;
}): EmptyState {
    const isNarrowed = Boolean(filters.search) || countActiveFilters({ ...filters, visibility: undefined }) > 0;

    if (distributorCount === 0) return 'no_distributors';
    if (!isNarrowed && (filters.visibility ?? 'in_store') === 'in_store') return 'nothing_in_store';
    if (isNarrowed) return 'no_match';

    return 'nothing_carried';
}

/** The three fields this page reads off a pricing rule. */
export type RuleSummary = Pick<PricingRule, 'id' | 'name' | 'disabled'>;

/** A sortable column heading: the column, its label, and how wide and aligned the heading is. */
export type SortableColumn = {
    column: SortColumn;
    label: string;
    width?: number;
    align?: 'left' | 'right' | 'center';
    title?: string;
};

/** The sortable columns, in the order they appear. Image is not among them and stays a plain heading. */
export const SORTABLE_COLUMNS: ReadonlyArray<SortableColumn> = [
    { column: 'title', label: msg('Name') },
    { column: 'upc', label: 'UPC', width: 130 },
    { column: 'manufacturer', label: msg('Manufacturer'), width: 120 },
    { column: 'category', label: msg('Category'), width: 140 },
    { column: 'cost', label: msg('Cost'), width: 80, align: 'right' },
    { column: 'map', label: 'MAP', width: 80, align: 'right' },
    { column: 'your_price', label: msg('Your price'), width: 108, align: 'right' },
    { column: 'stock', label: msg('Stock'), width: 60, align: 'right' },
];

/**
 * The "Priced by" options: the rules in the order they are tried, a paused one marked, then the default margin.
 *
 * @param rules The store's pricing rules, in order.
 * @returns The options for the filter panel.
 */
export function buildPricingRuleOptions(rules: readonly RuleSummary[]): PricingRuleOption[] {
    return [
        ...rules.map(rule => ({
            value: rule.id,
            label: rule.disabled ? t('{name} (paused)', { name: rule.name }) : rule.name,
        })),
        { value: 'default', label: t('Default margin (no rule matched)') },
    ];
}
