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

import type { TriggerOption } from './trigger-option';
import { t } from '../i18n/index';
import { useGetDistributorsQuery } from '../pages/distributors/api';
import { useGetProductFeedFilterOptionsQuery } from '../pages/product-feed/api';

/**
 * The vocabularies the rule forms address their axes by: categories, brands, product classes and distributors.
 *
 * @returns The four option lists, memoised per response, and whether either query is still loading.
 */
export function useTriggerOptions() {
    const filterOptions = useGetProductFeedFilterOptionsQuery();
    const distributors = useGetDistributorsQuery();

    const categories: TriggerOption[] = useMemo(() => (filterOptions.currentData?.categories ?? []).map(category => ({
        value: category.id,
        label: category.name,
        depth: category.depth,
        searchText: category.path,
    })), [filterOptions.currentData?.categories]);

    const manufacturers: TriggerOption[] = useMemo(() => (filterOptions.currentData?.manufacturers ?? []).map(manufacturer => ({
        value: manufacturer.id,
        label: manufacturer.name,
    })), [filterOptions.currentData?.manufacturers]);

    const productClasses: TriggerOption[] = useMemo(() => (filterOptions.currentData?.product_classes ?? []).map(productClass => ({
        value: productClass.id,
        label: productClass.name,
        searchText: productClass.slug,
        badges: [
            productClass.is_sot_required ? 'NFA' : null,
            productClass.is_ffl_required ? 'FFL' : null,
            productClass.is_ammunition ? t('Ammo') : null,
        ].filter((badge): badge is string => badge !== null),
    })), [filterOptions.currentData?.product_classes]);

    const distributorOptions: TriggerOption[] = useMemo(
        () => (distributors.currentData?.distributors ?? []).map(distributor => ({
            value: distributor.slug,
            label: distributor.name,
            searchText: distributor.slug,
            badges: distributor.enabled ? [] : [t('not enabled')],
            isOff: !distributor.enabled,
        })),
        [distributors.currentData?.distributors],
    );

    return {
        categories,
        manufacturers,
        productClasses,
        distributors: distributorOptions,
        isLoading: filterOptions.isLoading || distributors.isLoading,
    };
}
