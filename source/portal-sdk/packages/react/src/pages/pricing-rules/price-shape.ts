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

import type { MarkupBase, PricingRule } from './api';
import { msg, t } from '../../i18n/index';

/** What the dropdown in "Sell at [amount] [unit]" offers. */
export type PriceUnit = 'pct_cost' | 'fix_cost' | 'pct_msrp' | 'msrp' | 'map';

export const PRICE_UNITS: ReadonlyArray<{ value: PriceUnit; label: string }> = [
    { value: 'pct_cost', label: msg('% above my cost') },
    { value: 'fix_cost', label: msg('dollars above my cost') },
    { value: 'pct_msrp', label: msg('% below MSRP') },
    { value: 'msrp', label: 'MSRP' },
    { value: 'map', label: 'MAP' },
];

/** What the advanced controls' "Start from" offers. */
export const MARKUP_BASES: ReadonlyArray<{ value: MarkupBase; label: string }> = [
    { value: 'cost', label: msg('Wholesale cost') },
    { value: 'msrp', label: 'MSRP' },
    { value: 'map_then_cost', label: msg('MAP, or wholesale cost when there is no MAP') },
    { value: 'map_then_msrp', label: msg('MAP, or MSRP when there is no MAP') },
];

/**
 * Whether the unit needs a number typed beside it; `msrp` and `map` are a price on their own.
 *
 * @param unit The unit picked in the sentence.
 * @returns True when the sentence has an amount.
 */
export function unitTakesAmount(unit: PriceUnit): boolean {
    return unit !== 'msrp' && unit !== 'map';
}

/** The sentence "Sell at [amount] [unit], plus [plus]". */
export type SimplePrice = {
    unit: PriceUnit;
    /** The number in the sentence. Ignored by `msrp` and `map`. */
    amount: number | null;
    /** "plus $2.00" on top of a percentage over cost. Only `pct_cost` reads it. */
    plus: number | null;
};

/** The five stored fields that together make a rule's price. */
export type PriceFields = Pick<
    PricingRule,
    | 'apply_markup_price_to'
    | 'markup_percentage'
    | 'markup_value_fixed'
    | 'apply_only_when_has_map'
    | 'apply_only_when_has_msrp'
>;

/**
 * The stored fields for a sentence. The MSRP and MAP units carry their "only when" gate.
 *
 * @param price The sentence.
 * @returns The five price fields it stands for.
 */
export function priceFields(price: SimplePrice): PriceFields {
    const noGates = { apply_only_when_has_map: false, apply_only_when_has_msrp: false };

    switch (price.unit) {
        case 'pct_cost':
            return {
                ...noGates,
                apply_markup_price_to: 'cost',
                markup_percentage: price.amount,
                markup_value_fixed: price.plus !== null && price.plus !== 0 ? price.plus : null,
            };
        case 'fix_cost':
            return {
                ...noGates,
                apply_markup_price_to: 'cost',
                markup_percentage: null,
                markup_value_fixed: price.amount,
            };
        case 'pct_msrp':
            return {
                ...noGates,
                apply_markup_price_to: 'msrp',
                markup_percentage: price.amount === null || price.amount === 0 ? price.amount : -price.amount,
                markup_value_fixed: null,
                apply_only_when_has_msrp: true,
            };
        case 'msrp':
            return {
                ...noGates,
                apply_markup_price_to: 'msrp',
                markup_percentage: null,
                markup_value_fixed: null,
                apply_only_when_has_msrp: true,
            };
        case 'map':
            return {
                ...noGates,
                apply_markup_price_to: 'map_then_cost',
                markup_percentage: null,
                markup_value_fixed: null,
                apply_only_when_has_map: true,
            };
    }
}

/**
 * The sentence a saved rule reads as, or null when it has none and belongs in the advanced controls.
 *
 * @param rule The five stored price fields.
 * @returns The sentence, or null.
 */
export function simplePriceOf(rule: PriceFields): SimplePrice | null {
    const percentage = rule.markup_percentage;
    const fixedAmount = rule.markup_value_fixed;
    const isZero = (amount: number | null) => amount === null || amount === 0;
    const onlyWithMap = rule.apply_only_when_has_map;
    const onlyWithMsrp = rule.apply_only_when_has_msrp;

    switch (rule.apply_markup_price_to) {
        case 'cost':
            if (onlyWithMap || onlyWithMsrp) return null;
            if ((percentage ?? 0) < 0 || (fixedAmount ?? 0) < 0) return null;
            if (percentage === null && fixedAmount !== null) return { unit: 'fix_cost', amount: fixedAmount, plus: null };
            return { unit: 'pct_cost', amount: percentage ?? 0, plus: isZero(fixedAmount) ? null : fixedAmount };

        case 'msrp':
            if (!onlyWithMsrp || onlyWithMap || !isZero(fixedAmount) || (percentage ?? 0) > 0) return null;
            return isZero(percentage)
                ? { unit: 'msrp', amount: null, plus: null }
                : { unit: 'pct_msrp', amount: -(percentage as number), plus: null };

        case 'map_then_cost':
            if (!onlyWithMap || onlyWithMsrp || !isZero(percentage) || !isZero(fixedAmount)) return null;
            return { unit: 'map', amount: null, plus: null };

        default:
            return null;
    }
}

const BASE_WORDS: Record<MarkupBase, string> = {
    cost: msg('cost'),
    msrp: 'MSRP',
    map_then_cost: msg('MAP, or cost'),
    map_then_msrp: msg('MAP, or MSRP'),
};

/**
 * One short phrase for a rule's price, in the form's own words: "15% above cost", "MAP".
 *
 * @param rule The five stored price fields.
 * @returns The phrase.
 */
export function priceWords(rule: PriceFields): string {
    const simple = simplePriceOf(rule);

    return simple !== null ? simplePriceWords(simple) : advancedPriceWords(rule);
}

/**
 * The phrase for a price the sentence can say.
 *
 * @param simple The sentence.
 * @returns The phrase.
 */
function simplePriceWords(simple: SimplePrice): string {
    switch (simple.unit) {
        case 'pct_cost':
            return t('{amount} above cost', { amount: percent(simple.amount ?? 0) }) + (simple.plus ? ` + ${dollars(simple.plus)}` : '');
        case 'fix_cost':
            return t('{amount} above cost', { amount: dollars(simple.amount ?? 0) });
        case 'pct_msrp':
            return t('{amount} below MSRP', { amount: percent(simple.amount ?? 0) });
        case 'msrp':
            return 'MSRP';
        case 'map':
            return 'MAP';
    }
}

/**
 * The phrase for a price only the advanced controls can say: the base, then what is added, then the gates.
 *
 * @param rule The five stored price fields.
 * @returns The phrase, naming an unknown base as stored.
 */
function advancedPriceWords(rule: PriceFields): string {
    const base = BASE_WORDS[rule.apply_markup_price_to];
    const parts = [base !== undefined ? t(base) : String(rule.apply_markup_price_to)];
    const percentage = rule.markup_percentage ?? 0;
    const fixedAmount = rule.markup_value_fixed ?? 0;
    if (percentage !== 0) parts.push(`${percentage > 0 ? '+' : '−'} ${percent(Math.abs(percentage))}`);
    if (fixedAmount !== 0) parts.push(`${fixedAmount > 0 ? '+' : '−'} ${dollars(Math.abs(fixedAmount))}`);

    const gates: string[] = [];
    if (rule.apply_only_when_has_map) gates.push(t('a MAP above cost'));
    if (rule.apply_only_when_has_msrp) gates.push(t('an MSRP'));

    return parts.join(' ') + (gates.length ? ', ' + t('only with {conditions}', { conditions: gates.join(` ${t('and')} `) }) : '');
}

/**
 * A percentage as a word: 15, not 15.00; 12.5, not 12.50.
 *
 * @param value The percentage.
 * @returns The percentage with a "%" sign.
 */
export function percent(value: number): string {
    return `${Number(value.toFixed(2))}%`;
}

/**
 * A dollar amount to the cent, with thousands separators.
 *
 * @param amount The amount.
 * @returns The amount with a "$" sign.
 */
export function dollars(amount: number): string {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
