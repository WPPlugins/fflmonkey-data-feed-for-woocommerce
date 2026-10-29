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

import Select from 'react-select';

import { t } from '../../../i18n/index';
import { TreeMultiSelect } from '../../category-setup/tree-multi-select';
import { useFiltersPanel } from '../hooks/use-filters-panel';
import {
    type FiltersPanelProps,
    type PricingRuleOption,
    type SelectOption,
    type StringOption,
} from '../lib/filters-panel-model';

export type { PricingRuleOption } from '../lib/filters-panel-model';

/**
 * The filters, one under the other: manufacturer, category, storefront visibility, an in-stock toggle, and the pricing rule
 * that set the price. Every dropdown searches its options as the merchant types. Manufacturer, category and rule take several
 * values; visibility is a fixed list with "Everything" as its unfiltered state, so it is not clearable.
 *
 * @param props The filters in effect, the lists to pick from, and the apply callback.
 * @returns The fields' markup.
 */
export function FiltersPanel({ filters, onApply, manufacturerOptions, categoryOptions, pricingRuleOptions }: FiltersPanelProps) {
    const panel = useFiltersPanel({ filters, onApply, manufacturerOptions, categoryOptions, pricingRuleOptions });

    return (
        <div className="pf-filters-fields">
            <div className="pf-filter-field">
                <label htmlFor={panel.ids.manufacturer}>{t('Manufacturer')}</label>
                <Select<SelectOption, true>
                    inputId={panel.ids.manufacturer}
                    isMulti
                    value={panel.manufacturerValue}
                    onChange={panel.handleManufacturerChange}
                    options={panel.manufacturerSelectOptions}
                    placeholder={t('All manufacturers')}
                    isClearable
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    classNamePrefix="pf-rs"
                />
            </div>
            <div className="pf-filter-field">
                <label htmlFor={panel.ids.category}>{t('Category')}</label>
                <TreeMultiSelect
                    inputId={panel.ids.category}
                    ariaLabel={t('Filter by category')}
                    values={panel.categoryValues}
                    onChange={panel.handleCategoryChange}
                    options={panel.categoryTreeOptions}
                    placeholder={t('All categories')}
                    hasCounts={false}
                />
            </div>
            <div className="pf-filter-field">
                <label htmlFor={panel.ids.visibility}>{t('In your store')}</label>
                <Select<StringOption>
                    inputId={panel.ids.visibility}
                    value={panel.visibilityValue}
                    onChange={panel.handleVisibilityChange}
                    options={panel.visibilitySelectOptions}
                    aria-label={t('Filter by storefront visibility')}
                    classNamePrefix="pf-rs"
                />
            </div>
            <div className="pf-filter-field">
                <span className="pf-filter-label">{t('Show only')}</span>
                <label className="pf-filters-checkbox">
                    <input type="checkbox" checked={!!filters.in_stock_only} onChange={panel.handleInStockChange} />
                    <span>{t('In stock')}</span>
                </label>
                <label className="pf-filters-checkbox">
                    <input type="checkbox" checked={!!filters.above_msrp} onChange={panel.handleAboveMsrpChange} />
                    <span>{t('Priced above MSRP')}</span>
                </label>
            </div>
            <div className="pf-filter-field">
                <label htmlFor={panel.ids.pricingRule}>{t('Priced by')}</label>
                <Select<PricingRuleOption, true>
                    inputId={panel.ids.pricingRule}
                    isMulti
                    value={panel.pricingRuleValue}
                    onChange={panel.handlePricingRuleChange}
                    options={pricingRuleOptions}
                    placeholder={t('Any rule or margin')}
                    isClearable
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                    aria-label={t('Filter by pricing rule')}
                    classNamePrefix="pf-rs"
                />
            </div>
        </div>
    );
}
