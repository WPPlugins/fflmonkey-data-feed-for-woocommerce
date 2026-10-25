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

import type { ReactNode } from 'react';

import type { PreviewSample, RuleImpactPreview } from '../../components/rule-preview';
import type { PricingRule } from './api';
import { whyNotThisRule } from './example-reasons';
import type { PriceFields } from './price-shape';
import { numberOf } from './rule-numbers';

/** Most rows shown under Examples. The preview returns up to 25. */
export const MAX_EXAMPLES = 10;

/** A product the preview tried, and whether this rule is what priced it. */
type Example = {
    sample: PreviewSample;
    isMine: boolean;
    /** Why something else prices it, when something else does. */
    why: ReactNode | null;
};

/** One row under Examples: the product, who prices it, and the money columns. */
export type ExampleRow = Example & {
    pay: number | null;
    sell: number | null;
    make: number | null;
    /** The MAP floor raised the rule's own price to MAP. */
    isAtMap: boolean;
};

/**
 * Whether a preview's applied rule is the one being written. A create previews under a stand-in id the list has never seen.
 *
 * @param ruleId The rule the preview applied, or null.
 * @param initialId The rule being edited, or null for a new one.
 * @param byId The licence's rules by id.
 * @returns True when the draft priced the product.
 */
export function isThisRule(ruleId: number | null, initialId: number | null, byId: Map<number, PricingRule>): boolean {
    return ruleId !== null && (initialId !== null ? ruleId === initialId : !byId.has(ruleId));
}

/**
 * The rows under Examples: visible products, this rule's first, at most `MAX_EXAMPLES`.
 *
 * @param preview The preview the server answered.
 * @param initialId The rule being edited, or null for a new one.
 * @param byId The licence's rules by id.
 * @param fields The draft's price, or null before one is typed.
 * @param isFloorOn Whether the MAP floor applies to this rule.
 * @returns The rows, with their money columns worked out.
 */
export function exampleRowsOf(
    preview: RuleImpactPreview,
    initialId: number | null,
    byId: Map<number, PricingRule>,
    fields: PriceFields | null,
    isFloorOn: boolean,
): ExampleRow[] {
    const examples: Example[] = preview.samples
        .filter(sample => sample.after.visible)
        .map(sample => {
            const isMine = isThisRule(sample.after.applied_rule_id, initialId, byId);
            return { sample, isMine, why: isMine ? null : whyNotThisRule(sample, byId, fields) };
        })
        .sort((first, second) => Number(second.isMine) - Number(first.isMine))
        .slice(0, MAX_EXAMPLES);

    return examples.map(example => exampleRowOf(example, fields, isFloorOn));
}

/**
 * One row's money columns. A price on MAP is marked only when the floor raised it, not on a "sell at MAP" rule.
 *
 * @param example The product and who prices it.
 * @param fields The draft's price, or null before one is typed.
 * @param isFloorOn Whether the MAP floor applies to this rule.
 * @returns The row.
 */
function exampleRowOf(example: Example, fields: PriceFields | null, isFloorOn: boolean): ExampleRow {
    const { sample, isMine } = example;
    const pay = numberOf(sample.after.cost_price);
    const sell = numberOf(sample.after.price);
    const map = numberOf(sample.after.map_price);
    const make = pay !== null && sell !== null ? sell - pay : null;
    const isAtMap =
        isMine &&
        isFloorOn &&
        fields?.apply_markup_price_to !== 'map_then_cost' &&
        map !== null &&
        sell !== null &&
        Math.abs(sell - map) < 0.005;

    return { ...example, pay, sell, make, isAtMap };
}
