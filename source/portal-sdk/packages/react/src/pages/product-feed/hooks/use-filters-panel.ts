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

import { useId, type ChangeEvent } from 'react';

import {
    selectedOptions,
    selectedValues,
    toCategoryTreeOptions,
    toManufacturerSelectOptions,
    visibilityFromOption,
    visibilityOptionFor,
    visibilitySelectOptions,
    type FiltersPanelProps,
    type PricingRuleOption,
    type SelectOption,
    type StringOption,
} from '../lib/filters-panel-model';

/**
 * The filter panel's controls: the options each dropdown offers, what each shows as picked, what a change applies, and the
 * ids that tie each label to its control. The picked values are resolved from the filters, never held here, so a Clear or a
 * back-navigation moves the controls.
 *
 * @param inputs The filters in effect, the lists to pick from, and the callback that applies a change.
 * @returns The values, handlers and ids the panel's controls are wired to.
 */
export function useFiltersPanel({
    filters,
    onApply,
    manufacturerOptions,
    categoryOptions,
    pricingRuleOptions,
}: FiltersPanelProps) {
    const manufacturerSelectOptions = toManufacturerSelectOptions(manufacturerOptions);
    const idPrefix = useId();

    return {
        ids: {
            manufacturer: `${idPrefix}-manufacturer`,
            category: `${idPrefix}-category`,
            visibility: `${idPrefix}-visibility`,
            pricingRule: `${idPrefix}-pricing-rule`,
        },
        manufacturerSelectOptions,
        categoryTreeOptions: toCategoryTreeOptions(categoryOptions),
        visibilitySelectOptions: visibilitySelectOptions(),
        manufacturerValue: selectedOptions(manufacturerSelectOptions, filters.manufacturer_ids),
        categoryValues: (filters.category_ids ?? []).map(String),
        pricingRuleValue: selectedOptions(pricingRuleOptions, filters.pricing_rules),
        visibilityValue: visibilityOptionFor(filters.visibility),
        handleManufacturerChange: (options: readonly SelectOption[]) =>
            onApply({ manufacturer_ids: selectedValues(options) }),
        handleCategoryChange: (values: string[]) =>
            onApply({ category_ids: values.length > 0 ? values.map(Number) : undefined }),
        handlePricingRuleChange: (options: readonly PricingRuleOption[]) =>
            onApply({ pricing_rules: selectedValues(options) }),
        handleInStockChange: (event: ChangeEvent<HTMLInputElement>) =>
            onApply({ in_stock_only: event.currentTarget.checked || undefined }),
        handleAboveMsrpChange: (event: ChangeEvent<HTMLInputElement>) =>
            onApply({ above_msrp: event.currentTarget.checked || undefined }),
        handleVisibilityChange: (option: StringOption | null) =>
            onApply({ visibility: visibilityFromOption(option) }),
    };
}
