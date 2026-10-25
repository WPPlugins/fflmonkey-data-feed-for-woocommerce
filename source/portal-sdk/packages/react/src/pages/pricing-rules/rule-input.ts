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

import type { PricingRule, PricingRuleInput } from './api';
import type { PriceFields } from './price-shape';
import type { ProductScope } from './product-scope';

/** Everything the request body is built from. */
export type RuleInputParts = {
    /** The name as typed; empty falls back to `autoName`. */
    name: string;
    autoName: string;
    scope: ProductScope;
    fields: PriceFields;
    /** The rule being edited, or null for a new one. */
    initial: PricingRule | null;
    /** Sent on an edit only; a new rule is placed by the server. */
    nextSortOrder: number;
};

/**
 * The request body for a save or a preview. An edit keeps its place and its MAP floor override; a create is placed by the server.
 *
 * @param parts What the body is built from.
 * @returns The body.
 */
export function ruleInputOf(parts: RuleInputParts): PricingRuleInput {
    const { name, autoName, scope, fields, initial, nextSortOrder } = parts;

    return {
        name: (name.trim() || autoName).slice(0, 120),
        ...fields,
        categories: scope.categories,
        manufacturers: scope.manufacturers,
        product_classes: scope.product_classes,
        distributors: scope.distributors,
        upcs: scope.upcs,
        from_price: scope.from_price,
        to_price: scope.to_price,
        sort_order: initial?.sort_order ?? nextSortOrder,
        disabled: initial?.disabled ?? false,
        enforce_map_floor: initial?.enforce_map_floor ?? null,
        ...(initial ? {} : { auto_place: true }),
    };
}
