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

import { useMemo } from 'react';

import { t } from '../../../i18n/index';
import { useGetPricingRulesQuery } from '../../pricing-rules/api';
import {
    useGetProductFeedFilterOptionsQuery,
    useGetProductFeedQuery,
    type ProductFeedFilters,
} from '../api';
import { buildPricingRuleOptions } from '../lib/product-feed-model';
import { explainFailure } from '../../../lib/request-failure';

/**
 * What the product feed page reads from the server: the rows for the filters in effect,
 * the filter options, and the "Priced by" options built from the pricing rules.
 *
 * @param filters The filters, sort and page the list is asked for.
 * @returns The rows and their meta, the request's state, the filter options and the "Priced by" options.
 */
export function useProductFeedData(filters: ProductFeedFilters) {
    const { data, isFetching, isError, error } = useGetProductFeedQuery(filters);
    const { data: filterOptions } = useGetProductFeedFilterOptionsQuery();
    const { data: pricingRules } = useGetPricingRulesQuery();
    const pricingRuleOptions = useMemo(
        () => buildPricingRuleOptions(pricingRules?.rules ?? []),
        [pricingRules],
    );

    return {
        rows: data?.rows ?? [],
        meta: data?.meta,
        isFetching,
        isError,
        errorMessage: explainFailure(error, t('unknown error')),
        filterOptions,
        pricingRuleOptions,
    };
}
