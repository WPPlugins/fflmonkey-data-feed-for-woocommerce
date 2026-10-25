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

import type { PricingRule } from './api';
import type { ProductScope } from './product-scope';
import { parseCodes, type Resolved } from '../restrictions/paste-model';
import {
    amountOf,
    blankCondition,
    costCondition,
    isConditionComplete,
    type Condition,
    type FieldChoice,
    type FieldId,
    type RuleMode,
} from '../restrictions/rule-modal/rule-model';
import { msg, t, tn } from '../../i18n/index';

/** The things a pricing rule's condition can look at, in the order the picker offers them. */
export const PRICING_FIELDS: FieldChoice[] = [
    { id: 'category', label: msg('Category') },
    { id: 'brand', label: msg('Brand') },
    { id: 'distributor', label: msg('Distributor') },
    { id: 'kind', label: msg('Kind of product') },
    { id: 'cost', label: msg('Cost to you') },
];

/** "Which products?" as the form holds it: the exclusion's sentence, or a pasted list. */
export type ProductSentence = {
    mode: RuleMode;
    conditions: Condition[];
    /** The pasted list, as typed. */
    codes: string;
    /** The list a saved rule opened with, which saves as it is while unchanged, even when its products are gone. */
    openedCodes: string;
    /** UPCs a saved rule names beside its conditions, which the sentence does not show; carried through unchanged. */
    keptUpcs: string[];
};

/**
 * The sentence a rule opens with: a list when UPCs are all it names, otherwise its conditions; one empty category line for a new rule.
 *
 * @param rule The rule being edited, or null for a new one.
 * @returns The sentence.
 */
export function sentenceOf(rule: PricingRule | null): ProductSentence {
    const conditions = rule === null ? [] : conditionsOf(rule);
    const upcs = rule?.upcs ?? [];

    if (conditions.length === 0 && upcs.length > 0) {
        const codes = upcs.join('\n');

        return { mode: 'list', conditions: [blankCondition('category')], codes, openedCodes: codes, keptUpcs: [] };
    }

    return { mode: 'match', conditions: conditions.length > 0 ? conditions : [blankCondition('category')], codes: '', openedCodes: '', keptUpcs: upcs };
}

/**
 * The conditions a saved rule's axes read as, one per axis it sets.
 *
 * @param rule The saved rule.
 * @returns The conditions, in the picker's order.
 */
function conditionsOf(rule: PricingRule): Condition[] {
    const picks: Array<[FieldId, Array<number | string>]> = [
        ['category', rule.categories],
        ['brand', rule.manufacturers],
        ['distributor', rule.distributors],
        ['kind', rule.product_classes],
    ];
    const conditions = picks.filter(([, values]) => values.length > 0).map(([field, values]) => ({ ...blankCondition(field), values }));

    if (rule.from_price !== null || rule.to_price !== null) conditions.push(costCondition(rule.from_price, rule.to_price));

    return conditions;
}

/**
 * The products the sentence names, as the rule stores them. A condition not yet filled in names nothing, so the rule
 * reads as every product until it is; a list names the UPCs its codes found, or the codes themselves before they are looked up.
 *
 * @param sentence The sentence.
 * @param resolved What the pasted list came to, or null before it is looked up.
 * @returns The scope.
 */
export function scopeOf(sentence: ProductSentence, resolved: Resolved | null): ProductScope {
    const scope: ProductScope = { categories: [], manufacturers: [], product_classes: [], distributors: [], upcs: [], from_price: null, to_price: null };

    if (sentence.mode === 'list') return { ...scope, upcs: resolved?.upcs ?? parseCodes(sentence.codes) };

    for (const condition of sentence.conditions.filter(isConditionComplete)) {
        if (condition.field === 'category') scope.categories = condition.values.map(Number);
        if (condition.field === 'brand') scope.manufacturers = condition.values.map(Number);
        if (condition.field === 'distributor') scope.distributors = condition.values.map(String);
        if (condition.field === 'kind') scope.product_classes = condition.values.map(Number);
        if (condition.field === 'cost') Object.assign(scope, costBand(condition));
    }

    return { ...scope, upcs: sentence.keptUpcs };
}

/**
 * Whether a line has been started but not finished: a value picked or an amount typed, yet not enough to save, such as a
 * band with one end, or ends the wrong way round. Saving it would leave the line out and widen the rule.
 *
 * @param condition The line.
 * @returns True for a line started and not complete; false for one untouched or complete.
 */
export function isHalfFilled(condition: Condition): boolean {
    const isStarted = condition.values.length > 0 || condition.amount.trim() !== '' || condition.upTo.trim() !== '';

    return isStarted && !isConditionComplete(condition);
}

/**
 * A cost condition as the band the rule stores.
 *
 * @param condition The cost condition.
 * @returns The low and high ends; the one a comparison does not use is null.
 */
function costBand(condition: Condition): Pick<ProductScope, 'from_price' | 'to_price'> {
    const amount = amountOf(condition.amount);

    if (condition.comparison === 'at_most') return { from_price: null, to_price: amount };
    if (condition.comparison === 'at_least') return { from_price: amount, to_price: null };

    return { from_price: amount, to_price: amountOf(condition.upTo) };
}

/**
 * The codes that found a product with no UPC, which a pricing rule cannot name.
 *
 * @param resolved What the codes came to, or null.
 * @returns The words, or '' when there are none.
 */
export function noUpcWords(resolved: Resolved | null): string {
    if (resolved === null || resolved.noUpc.length === 0) return '';

    return t('No UPC, which a pricing rule needs, so left off: {codes}', { codes: resolved.noUpc.join(', ') });
}

/**
 * What a saved rule names that the sentence does not show, which saving keeps. The UPCs narrow the rule, as every condition
 * does: it prices only those of them the sentence also names.
 *
 * @param sentence The sentence.
 * @returns "And only 3 products, by UPC", or '' when there is nothing aside.
 */
export function keptUpcWords(sentence: ProductSentence): string {
    const count = sentence.mode === 'match' ? sentence.keptUpcs.length : 0;
    if (count === 0) return '';

    return tn('And only {count} product, by UPC', 'And only {count} products, by UPC', count, { count: count.toLocaleString('en-US') });
}
