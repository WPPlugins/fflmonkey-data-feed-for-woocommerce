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

import type { TriggerOption } from '../../components/trigger-set-editor';
import type { ProductRestriction, ProductRestrictionInput, RestrictionMatchesBody } from './api';

export { countValue, describe, displayName, productCount, suggestName } from './exclusion-words';

/** One exclusion as the editor holds it: a search. Filters AND together and the values inside one OR. */
export type Draft = {
    /** Not an axis: a name search is saved as the UPCs of the products it found. */
    search: string;
    manufacturers: number[];
    categories: number[];
    product_classes: number[];
    min_stock: number | null;
    from_price: number | null;
    to_price: number | null;
    /** From a pasted list, or from a saved exclusion that names products. */
    upcs: string[];
    /** Only from exclusions saved before; a paste is stored as UPCs. */
    skus: string[];
    /** Only from exclusions saved before; not offered as a filter. */
    distributor_slugs: string[];
};

export const EMPTY_DRAFT: Draft = {
    search: '',
    manufacturers: [],
    categories: [],
    product_classes: [],
    min_stock: null,
    from_price: null,
    to_price: null,
    upcs: [],
    skus: [],
    distributor_slugs: [],
};

/** The names behind the ids an exclusion names. */
export type ExclusionOptions = {
    manufacturers: TriggerOption[];
    categories: TriggerOption[];
    productClasses: TriggerOption[];
};

/**
 * A saved exclusion, opened for editing.
 *
 * @param restriction The saved rule.
 * @returns A draft holding its filters, with copies of its lists.
 */
export function draftFrom(restriction: ProductRestriction): Draft {
    return {
        search: '',
        manufacturers: [...restriction.manufacturers],
        categories: [...restriction.categories],
        product_classes: [...restriction.product_classes],
        min_stock: restriction.min_stock,
        from_price: restriction.from_price,
        to_price: restriction.to_price,
        upcs: [...restriction.upcs],
        skus: [...restriction.skus],
        distributor_slugs:
            restriction.distributor_slugs.length > 0
                ? [...restriction.distributor_slugs]
                : restriction.distributor_slug
                  ? [restriction.distributor_slug]
                  : [],
    };
}

/**
 * What the match list is asked for.
 *
 * @param draft The draft.
 * @returns The request body, with the search trimmed and left out when blank.
 */
export function matchBody(draft: Draft): RestrictionMatchesBody {
    return {
        manufacturers: draft.manufacturers,
        categories: draft.categories,
        product_classes: draft.product_classes,
        distributor_slugs: draft.distributor_slugs,
        upcs: draft.upcs,
        skus: draft.skus,
        min_stock: draft.min_stock,
        from_price: draft.from_price,
        to_price: draft.to_price,
        search: draft.search.trim() || undefined,
    };
}

/**
 * The rule a draft saves as: one exclude rule, or, for a name search, only the UPCs it found.
 *
 * @param draft The draft.
 * @param name The name to save it under.
 * @param options `disabled` keeps a saved rule's switch; `foundUpcs` replaces every filter with the products a search found.
 * @returns The request body.
 */
export function ruleInput(
    draft: Draft,
    name: string,
    options: { disabled?: boolean; foundUpcs?: string[] } = {},
): ProductRestrictionInput {
    const base: ProductRestrictionInput = {
        name,
        restriction_type: 'exclude',
        distributor_slug: null,
        distributor_slugs: [],
        disabled: options.disabled ?? false,
        categories: [],
        manufacturers: [],
        product_classes: [],
        upcs: [],
        skus: [],
        min_stock: null,
        from_price: null,
        to_price: null,
    };

    if (options.foundUpcs) {
        return { ...base, upcs: options.foundUpcs };
    }

    return {
        ...base,
        distributor_slug: draft.distributor_slugs[0] ?? null,
        distributor_slugs: draft.distributor_slugs,
        categories: draft.categories,
        manufacturers: draft.manufacturers,
        product_classes: draft.product_classes,
        upcs: draft.upcs,
        skus: draft.skus,
        min_stock: draft.min_stock,
        from_price: draft.from_price,
        to_price: draft.to_price,
    };
}
