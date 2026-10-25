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
import type { ProductRestriction } from './api';
import type { Draft, ExclusionOptions } from './exclusion';
import { msg, t, tn } from '../../i18n/index';

/**
 * The labels behind a list of ids.
 *
 * @param values The ids.
 * @param options The options to read the labels from.
 * @returns A label per id, or "#id" for one the options do not have.
 */
export function namesOf(values: Array<number | string>, options: TriggerOption[]): string[] {
    const byValue = new Map(options.map(option => [String(option.value), option.label]));

    return values.map(value => byValue.get(String(value)) ?? `#${value}`);
}

/**
 * A list as words: "Glock", "Glock or Sig Sauer", "Glock, Sig Sauer or 3 more".
 *
 * @param names The names.
 * @param max How many to name before counting the rest.
 * @returns The sentence.
 */
export function listWords(names: string[], max = 2): string {
    if (names.length <= max) return names.join(` ${t('or')} `);

    return t('{names} or {count} more', { names: names.slice(0, max).join(', '), count: names.length - max });
}

/**
 * An amount as dollars, with cents only when there are some.
 *
 * @param amount The amount.
 * @returns "$5" or "$4.50".
 */
export function money(amount: number): string {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: amount % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

/**
 * A cost range in words.
 *
 * @param from The lower bound, or null.
 * @param to The upper bound, or null.
 * @returns "$5 to $10", "$10 or less", "$5 or more", or '' when neither is set.
 */
export function costWords(from: number | null, to: number | null): string {
    if (from !== null && to !== null) return t('{from} to {to}', { from: money(from), to: money(to) });
    if (to !== null) return t('{amount} or less', { amount: money(to) });
    if (from !== null) return t('{amount} or more', { amount: money(from) });

    return '';
}

/**
 * A count as the US writes it, for a counted phrase's `{count}`.
 *
 * @param count The number.
 * @returns The values to pass to tn(): "2,554" for 2554.
 */
export function countValue(count: number): { count: string } {
    return { count: count.toLocaleString('en-US') };
}

/**
 * A number of products: "1 product", "2,554 products".
 *
 * @param count The number.
 * @returns The phrase.
 */
export function productCount(count: number): string {
    return tn('{count} product', '{count} products', count, countValue(count));
}

/**
 * What an exclusion leaves out, in a sentence, read from the rule itself so it describes old rules too.
 *
 * @param restriction The rule or draft.
 * @param options The names behind the ids.
 * @returns "Brand is Glock, and category is Handguns".
 */
export function describe(restriction: ProductRestriction | Draft, options: ExclusionOptions): string {
    const parts: string[] = [];
    const upcs = restriction.upcs.length;
    const skus = restriction.skus.length;
    const slugs =
        'restriction_type' in restriction && restriction.distributor_slugs.length === 0 && restriction.distributor_slug
            ? [restriction.distributor_slug]
            : restriction.distributor_slugs;

    if (restriction.manufacturers.length) {
        parts.push(t('brand is {names}', { names: listWords(namesOf(restriction.manufacturers, options.manufacturers)) }));
    }
    if (restriction.categories.length) {
        parts.push(t('category is {names}', { names: listWords(namesOf(restriction.categories, options.categories)) }));
    }
    if (restriction.product_classes.length) {
        parts.push(t('kind is {names}', { names: listWords(namesOf(restriction.product_classes, options.productClasses).map(name => name.toLowerCase())) }));
    }
    if (upcs) parts.push(tn('{count} product by UPC', '{count} products by UPC', upcs, countValue(upcs)));
    if (skus) parts.push(tn('{count} distributor SKU', '{count} distributor SKUs', skus, countValue(skus)));
    if (restriction.min_stock !== null) parts.push(t('fewer than {count} in stock', { count: restriction.min_stock }));
    if (restriction.from_price !== null || restriction.to_price !== null) {
        parts.push(t('costs you {amount}', { amount: costWords(restriction.from_price, restriction.to_price) }));
    }
    if (slugs.length) parts.push(t('only from {distributors}', { distributors: slugs.join(', ') }));

    const text = parts.join(`, ${t('and')} `);

    if ('restriction_type' in restriction && restriction.restriction_type === 'only_show') {
        return text
            ? t('Only shows products where {conditions}. Everything else is held back.', { conditions: text })
            : t('Only shows products matching it. Everything else is held back.');
    }

    if (!text) return t('Everything. Your store gets nothing.');

    return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The prefix of the rule names the six-field page saved under. */
const MANAGED_PREFIX = 'simple:';

/** The names the six-field page's managed rules read as. */
const MANAGED_NAMES: Record<string, string> = {
    brands: msg('Brands'),
    categories: msg('Categories'),
    classes: msg('Product types'),
    upcs: msg('UPCs'),
    skus: msg('Distributor SKUs'),
    stock: msg('Low stock'),
};

/**
 * The name an exclusion is shown under.
 *
 * @param restriction The rule.
 * @returns Its name, a readable one for a managed rule, or "Exclusion #id" when it has none.
 */
export function displayName(restriction: ProductRestriction): string {
    if (restriction.name.startsWith(MANAGED_PREFIX)) {
        const managed = MANAGED_NAMES[restriction.name.slice(MANAGED_PREFIX.length)];

        return managed !== undefined ? t(managed) : restriction.name;
    }

    return restriction.name || t('Exclusion #{id}', { id: restriction.id });
}

/**
 * A name to start from, built from what the search is. The merchant can change it.
 *
 * @param draft The draft.
 * @param options The names behind the ids.
 * @param firstTitle The first matched product's title.
 * @param matched How many products match.
 * @returns The one product's title, "Search: ...", the filters joined, or "Exclusion".
 */
export function suggestName(draft: Draft, options: ExclusionOptions, firstTitle?: string, matched?: number): string {
    const search = draft.search.trim();
    const isOnlySearch =
        search !== '' &&
        !draft.manufacturers.length &&
        !draft.categories.length &&
        !draft.product_classes.length &&
        draft.min_stock === null &&
        draft.from_price === null &&
        draft.to_price === null &&
        !draft.upcs.length &&
        !draft.skus.length;

    if (matched === 1 && firstTitle) return firstTitle;
    if (isOnlySearch) return t('Search: {search}', { search });

    const parts: string[] = [];
    if (draft.manufacturers.length) parts.push(listWords(namesOf(draft.manufacturers, options.manufacturers)));
    if (draft.categories.length) parts.push(listWords(namesOf(draft.categories, options.categories)));
    if (draft.product_classes.length) parts.push(listWords(namesOf(draft.product_classes, options.productClasses)));
    if (draft.upcs.length) parts.push(t('Pasted list, {products}', { products: productCount(draft.upcs.length) }));
    if (draft.skus.length) parts.push(tn('{count} SKU', '{count} SKUs', draft.skus.length, countValue(draft.skus.length)));
    if (draft.min_stock !== null) parts.push(t('under {count} in stock', { count: draft.min_stock }));
    if (draft.from_price !== null || draft.to_price !== null) parts.push(t('costing {amount}', { amount: costWords(draft.from_price, draft.to_price) }));
    if (search) parts.push(`"${search}"`);

    return parts.join(', ') || t('Exclusion');
}
