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

import type { MarkupBase } from './api';
import {
    priceFields,
    simplePriceOf,
    unitTakesAmount,
    type PriceFields,
    type PriceUnit,
    type SimplePrice,
} from './price-shape';
import { t } from '../../i18n/index';

/** The simple controls as typed: "Sell at [amount] [unit]", plus the optional dollars. */
export type SimpleDraft = { unit: PriceUnit; amount: string; plus: string; showPlus: boolean };

/** The advanced controls as typed: every stored price field, with the two gates spelled out. */
export type AdvancedDraft = {
    base: MarkupBase;
    percentage: string;
    fixedAmount: string;
    onlyWithMap: boolean;
    onlyWithMsrp: boolean;
};

/** What a draft stands for: the five fields, or why there are none yet. */
export type PricedDraft = { fields: PriceFields | null; problem: string | null };

/** The price a new rule starts with. */
export const NEW_RULE: SimplePrice = { unit: 'pct_cost', amount: null, plus: null };

/** What the preview runs on until a price is typed, so the product count answers at once. */
export const ZERO_MARKUP: PriceFields = priceFields({ unit: 'pct_cost', amount: 0, plus: null });

/**
 * The simple controls for a sentence.
 *
 * @param price The sentence.
 * @returns The controls' draft, with the dollars row open when there are dollars.
 */
export function simpleDraftOf(price: SimplePrice): SimpleDraft {
    return {
        unit: price.unit,
        amount: price.amount !== null && unitTakesAmount(price.unit) ? String(price.amount) : '',
        plus: price.plus !== null ? String(price.plus) : '',
        showPlus: price.plus !== null,
    };
}

/**
 * The advanced controls for five stored fields.
 *
 * @param fields The stored price fields.
 * @returns The controls' draft.
 */
export function advancedDraftOf(fields: PriceFields): AdvancedDraft {
    return {
        base: fields.apply_markup_price_to,
        percentage: fields.markup_percentage !== null ? String(fields.markup_percentage) : '',
        fixedAmount: fields.markup_value_fixed !== null ? String(fields.markup_value_fixed) : '',
        onlyWithMap: fields.apply_only_when_has_map,
        onlyWithMsrp: fields.apply_only_when_has_msrp,
    };
}

/**
 * The price the simple controls describe, or the reason there is none yet.
 *
 * @param draft The simple controls as typed.
 * @returns The five fields, or the problem to show.
 */
export function priceFromSimple(draft: SimpleDraft): PricedDraft {
    const amount = parseAmount(draft.amount);
    const plus = draft.unit === 'pct_cost' && draft.showPlus ? parseAmount(draft.plus) : null;
    const problem = simpleDraftProblem(draft.unit, amount, plus);

    if (problem !== null) return { fields: null, problem };

    return { fields: priceFields({ unit: draft.unit, amount, plus }), problem: null };
}

/**
 * Why the simple controls describe no price yet.
 *
 * @param unit The unit picked.
 * @param amount The amount typed, or null.
 * @param plus The dollars typed, or null.
 * @returns The problem to show, or null when the price is complete.
 */
function simpleDraftProblem(unit: PriceUnit, amount: number | null, plus: number | null): string | null {
    if (unitTakesAmount(unit)) {
        if (amount === null) return t('Enter an amount to save this rule.');
        if (amount < 0) return t('Enter an amount of 0 or more.');
        if (unit !== 'fix_cost' && amount > 999.99) return t('Enter a percentage under 1,000.');
        if (unit === 'pct_msrp' && amount > 100) return t('A discount cannot be more than 100%.');
    }
    if (plus !== null && plus < 0) return t('Enter a dollar amount of 0 or more.');

    return null;
}

/**
 * The price the advanced controls describe, or the reason there is none yet.
 *
 * @param draft The advanced controls as typed.
 * @returns The five fields, or the problem to show.
 */
export function priceFromAdvanced(draft: AdvancedDraft): PricedDraft {
    const percentage = parseAmount(draft.percentage);
    if (percentage !== null && (percentage < -100 || percentage > 999.99)) {
        return { fields: null, problem: t('Enter a percentage between -100 and 999.99.') };
    }

    return {
        fields: {
            apply_markup_price_to: draft.base,
            markup_percentage: percentage,
            markup_value_fixed: parseAmount(draft.fixedAmount),
            apply_only_when_has_map: draft.onlyWithMap,
            apply_only_when_has_msrp: draft.onlyWithMsrp,
        },
        problem: null,
    };
}

/**
 * The sentence the advanced controls can go back to, or null when they describe a price the sentence cannot say.
 *
 * @param draft The advanced controls as typed.
 * @returns The sentence, or null.
 */
export function simpleFromAdvanced(draft: AdvancedDraft): SimplePrice | null {
    const { fields } = priceFromAdvanced(draft);
    return fields === null ? null : simplePriceOf(fields);
}

/**
 * A typed amount as a number, or null when the box is empty or not a number.
 *
 * @param raw The box's contents.
 * @returns The number, or null.
 */
export function parseAmount(raw: string): number | null {
    if (raw.trim() === '') return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
}
