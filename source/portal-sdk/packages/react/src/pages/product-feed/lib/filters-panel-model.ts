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
import type { TreeOption } from '../../category-setup/use-tree-select';
import type { PricingRuleFilterValue, ProductFeedFilters, VisibilityFilter } from '../api';

export type ManufacturerOption = { id: number; name: string };
/** `path` is the root-to-leaf display path; the bare name shows when it is absent. `parent_id` and `depth` place it in the tree. */
export type CategoryOption = { id: number; name: string; path?: string; parent_id?: number | null; depth?: number };
/** A "Priced by" option, built by the page with its label. */
export type PricingRuleOption = { value: PricingRuleFilterValue; label: string };
export type SelectOption = { value: number; label: string };
/** Visibility keys off a string, not an id. */
export type StringOption = { value: string; label: string };

export type FiltersPanelProps = {
    filters: ProductFeedFilters;
    onApply: (patch: Partial<ProductFeedFilters>) => void;
    manufacturerOptions: ManufacturerOption[];
    categoryOptions: CategoryOption[];
    pricingRuleOptions: PricingRuleOption[];
};

/** The visibility choices. "In your store" is the list's default; "Everything" is the whole catalogue. */
const VISIBILITY_OPTIONS: StringOption[] = [
    { value: 'all', label: msg('Everything') },
    { value: 'in_store', label: msg('In your store') },
    { value: 'hidden', label: msg('Not in your store (any reason)') },
    { value: 'restricted', label: msg('Held back by your restrictions') },
    { value: 'no_offers', label: msg('Not stocked by your distributors') },
    { value: 'no_price', label: msg('Stocked, but sent with no price') },
    { value: 'not_published', label: msg('Retired from the catalogue') },
    { value: 'no_image', label: msg('No picture yet') },
];

/**
 * The visibility dropdown's options, in the merchant's words.
 *
 * @returns One option per visibility choice, "Everything" first.
 */
export function visibilitySelectOptions(): StringOption[] {
    return VISIBILITY_OPTIONS.map(option => ({ value: option.value, label: t(option.label) }));
}

/**
 * The manufacturer dropdown's options.
 *
 * @param options The manufacturers the filter options list.
 * @returns One option per manufacturer, labelled by name.
 */
export function toManufacturerSelectOptions(options: ManufacturerOption[]): SelectOption[] {
    return options.map(manufacturer => ({
        value: manufacturer.id,
        label: manufacturer.name,
    }));
}

/**
 * The category picker's tree: each parent before its children and siblings by name, with no counts and nothing new.
 *
 * @param options The categories the filter options list.
 * @returns One tree row per category.
 */
export function toCategoryTreeOptions(options: CategoryOption[]): TreeOption[] {
    const parents = new Set(options.map(category => category.parent_id).filter((id): id is number => id !== null && id !== undefined));
    const sorted = [...options].sort((left, right) => (left.path ?? left.name).localeCompare(right.path ?? right.name, 'en'));

    return sorted.map(category => ({
        value: String(category.id),
        name: category.name,
        parent: category.parent_id === null || category.parent_id === undefined ? null : String(category.parent_id),
        depth: category.depth ?? 0,
        path: category.path ?? category.name,
        count: 0,
        isNew: false,
        hasChildren: parents.has(category.id),
    }));
}

/**
 * The options whose values a filter names. A value with no option left is dropped rather than shown as an empty chip.
 *
 * @param options The dropdown's options.
 * @param values The values the filter holds, or undefined for none.
 * @returns The options to show as picked.
 */
export function selectedOptions<Value, Option extends { value: Value }>(
    options: readonly Option[],
    values: readonly Value[] | undefined,
): Option[] {
    return options.filter(option => values?.includes(option.value));
}

/**
 * The values of the options picked, or undefined when none is, so the codec leaves the parameter out of the URL.
 *
 * @param options The options react-select reports as picked.
 * @returns Their values, or undefined.
 */
export function selectedValues<Value>(options: readonly { value: Value }[]): Value[] | undefined {
    return options.length > 0 ? options.map(option => option.value) : undefined;
}

/**
 * The visibility option a filter value selects.
 *
 * @param visibility The filter's visibility, where null and undefined both mean the default, "In your store".
 * @returns The matching option, or null.
 */
export function visibilityOptionFor(visibility: ProductFeedFilters['visibility']): StringOption | null {
    return visibilitySelectOptions().find(option => option.value === (visibility ?? 'in_store')) ?? null;
}

/**
 * The filter value a visibility option applies; a cleared choice is null, the default "In your store".
 *
 * @param option The option picked, or null when cleared.
 * @returns The visibility slice, or null for the default.
 */
export function visibilityFromOption(option: StringOption | null): VisibilityFilter | null {
    const value = option?.value ?? '';

    return value === '' ? null : (value as VisibilityFilter);
}
