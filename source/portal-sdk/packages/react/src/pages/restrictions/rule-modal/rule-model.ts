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

import type { TriggerOption, TriggerValue } from '../../../components/trigger-set-editor';
import type { ProductRestriction } from '../api';
import { EMPTY_DRAFT, displayName, draftFrom, type Draft, type ExclusionOptions } from '../exclusion';
import type { Resolved } from '../paste-model';
import { msg } from '../../../i18n/index';

/** What one condition looks at. Distributor is a pricing rule's; an exclusion offers the rest. */
export type FieldId = 'category' | 'brand' | 'distributor' | 'kind' | 'stock' | 'cost';

/** A field as a sentence's picker offers it. */
export type FieldChoice = { id: FieldId; label: string };

/** The names a condition picks from; distributors only where the sentence offers them. */
export type ConditionOptions = ExclusionOptions & { distributors?: TriggerOption[] };

/** How a cost condition compares; both ends of the band are included. */
export type CostComparison = 'at_most' | 'at_least' | 'between';

/** One line of the sentence. Numbers are held as typed and read when the rule is built. */
export type Condition = {
    field: FieldId;
    /** The categories, brands, distributors or kinds picked; any one of them matches. */
    values: TriggerValue[];
    /** Stock: fewer than this. Cost: the amount, or the low end of a range. */
    amount: string;
    /** Cost between: the high end. */
    upTo: string;
    comparison: CostComparison;
};

/** The modal's two ways of saying what to leave out. */
export type RuleMode = 'match' | 'list';

/** An exclusion as the modal holds it. */
export type RuleForm = {
    mode: RuleMode;
    conditions: Condition[];
    /** The pasted list, as typed. */
    codes: string;
    name: string;
    /** What a saved exclusion holds that the modal does not show, carried through unchanged. */
    kept: Pick<Draft, 'distributor_slugs' | 'upcs' | 'skus'>;
};

/** The things an exclusion's condition can look at, in the order the picker offers them. */
export const FIELDS: FieldChoice[] = [
    { id: 'category', label: msg('Category') },
    { id: 'brand', label: msg('Brand') },
    { id: 'kind', label: msg('Kind of product') },
    { id: 'stock', label: msg('Stock') },
    { id: 'cost', label: msg('Cost to you') },
];

/** The ways a cost condition compares. */
export const COST_COMPARISONS: Array<{ id: CostComparison; label: string }> = [
    { id: 'at_most', label: msg('is at most') },
    { id: 'at_least', label: msg('is at least') },
    { id: 'between', label: msg('is between') },
];

const NOTHING_KEPT: RuleForm['kept'] = { distributor_slugs: [], upcs: [], skus: [] };

/**
 * A condition on a field with nothing picked or typed yet.
 *
 * @param field What it looks at.
 * @returns The empty condition.
 */
export function blankCondition(field: FieldId): Condition {
    return { field, values: [], amount: '', upTo: '', comparison: 'at_most' };
}

/**
 * The form a new exclusion opens with: one empty category condition.
 *
 * @returns The form.
 */
export function newForm(): RuleForm {
    return { mode: 'match', conditions: [blankCondition('category')], codes: '', name: '', kept: NOTHING_KEPT };
}

/**
 * A saved exclusion, opened in the modal: a list of codes when that is all it names, otherwise its conditions.
 *
 * @param rule The saved exclusion.
 * @returns The form, with what the modal does not show kept aside.
 */
export function formFrom(rule: ProductRestriction): RuleForm {
    const draft = draftFrom(rule);
    const conditions = conditionsFrom(draft);
    const codes = [...draft.upcs, ...draft.skus];
    const name = rule.name === '' ? '' : displayName(rule);

    if (conditions.length === 0 && codes.length > 0) {
        return { mode: 'list', conditions: [blankCondition('category')], codes: codes.join('\n'), name, kept: { ...NOTHING_KEPT, distributor_slugs: draft.distributor_slugs } };
    }

    return {
        mode: 'match',
        conditions: conditions.length > 0 ? conditions : [blankCondition('category')],
        codes: '',
        name,
        kept: { distributor_slugs: draft.distributor_slugs, upcs: draft.upcs, skus: draft.skus },
    };
}

/**
 * The conditions a draft's filters read as, one per field it sets.
 *
 * @param draft The draft.
 * @returns The conditions, in the picker's order.
 */
function conditionsFrom(draft: Draft): Condition[] {
    const conditions: Condition[] = [];

    if (draft.categories.length) conditions.push({ ...blankCondition('category'), values: draft.categories });
    if (draft.manufacturers.length) conditions.push({ ...blankCondition('brand'), values: draft.manufacturers });
    if (draft.product_classes.length) conditions.push({ ...blankCondition('kind'), values: draft.product_classes });
    if (draft.min_stock !== null) conditions.push({ ...blankCondition('stock'), amount: String(draft.min_stock) });
    if (draft.from_price !== null || draft.to_price !== null) conditions.push(costCondition(draft.from_price, draft.to_price));

    return conditions;
}

/**
 * A cost band as a condition.
 *
 * @param from The low end, or null.
 * @param to The high end, or null.
 * @returns "between" when both are set, otherwise "at least" or "at most".
 */
export function costCondition(from: number | null, to: number | null): Condition {
    const condition = blankCondition('cost');

    if (from !== null && to !== null) return { ...condition, comparison: 'between', amount: String(from), upTo: String(to) };
    if (from !== null) return { ...condition, comparison: 'at_least', amount: String(from) };

    return { ...condition, comparison: 'at_most', amount: String(to) };
}

/**
 * An amount of money as typed, read as a number.
 *
 * @param text What was typed.
 * @returns The amount, or null when it is not one: digits, with up to two decimals.
 */
export function amountOf(text: string): number | null {
    const trimmed = text.trim();

    return /^\d+(\.\d{1,2})?$/.test(trimmed) ? Number(trimmed) : null;
}

/**
 * A stock floor as typed, read as a number.
 *
 * @param text What was typed.
 * @returns The whole number above zero, or null.
 */
export function stockOf(text: string): number | null {
    const trimmed = text.trim();

    return /^\d+$/.test(trimmed) && Number(trimmed) > 0 ? Number(trimmed) : null;
}

/**
 * Whether a condition says enough to save.
 *
 * @param condition The condition.
 * @returns True when something is picked, or every number it needs is a valid one.
 */
export function isConditionComplete(condition: Condition): boolean {
    if (condition.field === 'stock') return stockOf(condition.amount) !== null;
    if (condition.field !== 'cost') return condition.values.length > 0;

    const amount = amountOf(condition.amount);
    if (amount === null) return false;
    if (condition.comparison !== 'between') return true;

    const upTo = amountOf(condition.upTo);

    return upTo !== null && upTo >= amount;
}

/**
 * The fields a condition may switch to: its own and those no other condition uses.
 *
 * @param conditions Every condition.
 * @param index The condition asking.
 * @param fields The fields the sentence offers; an exclusion's by default.
 * @returns The fields, in the picker's order.
 */
export function freeFields(conditions: Condition[], index: number, fields: readonly FieldChoice[] = FIELDS): FieldChoice[] {
    const taken = new Set(conditions.filter((_condition, other) => other !== index).map(condition => condition.field));

    return fields.filter(field => !taken.has(field.id));
}

/**
 * The field the next "and" line starts on.
 *
 * @param conditions Every condition.
 * @param fields The fields the sentence offers; an exclusion's by default.
 * @returns The first field none of them uses, or null when every one is used.
 */
export function nextField(conditions: Condition[], fields: readonly FieldChoice[] = FIELDS): FieldId | null {
    const taken = new Set(conditions.map(condition => condition.field));

    return fields.find(field => !taken.has(field.id))?.id ?? null;
}

/**
 * The draft the conditions describe, with what the modal kept aside.
 *
 * @param form The form.
 * @returns The draft, ready to count or save.
 */
export function matchDraft(form: RuleForm): Draft {
    const draft: Draft = { ...EMPTY_DRAFT, ...form.kept };

    for (const condition of form.conditions) {
        if (condition.field === 'category') draft.categories = condition.values.map(Number);
        if (condition.field === 'brand') draft.manufacturers = condition.values.map(Number);
        if (condition.field === 'kind') draft.product_classes = condition.values.map(Number);
        if (condition.field === 'stock') draft.min_stock = stockOf(condition.amount);
        if (condition.field === 'cost') Object.assign(draft, costBand(condition));
    }

    return draft;
}

/**
 * A cost condition as the band the server takes.
 *
 * @param condition The cost condition.
 * @returns The low and high ends; the one a comparison does not use is null.
 */
function costBand(condition: Condition): Pick<Draft, 'from_price' | 'to_price'> {
    const amount = amountOf(condition.amount);

    if (condition.comparison === 'at_most') return { from_price: null, to_price: amount };
    if (condition.comparison === 'at_least') return { from_price: amount, to_price: null };

    return { from_price: amount, to_price: amountOf(condition.upTo) };
}

/**
 * The draft a looked-up list saves as: the products' UPCs, and the SKUs of products that have none.
 *
 * @param form The form.
 * @param resolved What the codes were found to be.
 * @returns The draft.
 */
export function listDraft(form: RuleForm, resolved: Resolved): Draft {
    return { ...EMPTY_DRAFT, distributor_slugs: form.kept.distributor_slugs, upcs: resolved.upcs, skus: resolved.noUpc };
}
