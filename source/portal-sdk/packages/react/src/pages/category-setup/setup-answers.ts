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

import type { PortalHost } from '../../../../core/src/index';
import { t, tn } from '../../i18n/index';

/** Whether the merchant's own products stay. */
export type ProductsAnswer = 'keep' | 'remove';

/** The store's categories kept and filled, FFL Monkey's added beside them, or FFL Monkey's in their place. */
export type CategoriesAnswer = 'keep' | 'add' | 'replace';

/** With the store's own categories: which new ones to make for products none of them fits. */
export type MoreAnswer = 'none' | 'gaps' | 'kinds';

/** With FFL Monkey's categories: how many levels of them. */
export type DepthAnswer = '1' | '2' | '3';

/** The form's answers. */
export type SetupAnswers = {
    products: ProductsAnswer;
    categories: CategoriesAnswer;
    more: MoreAnswer;
    depth: DepthAnswer;
};

/** The answers the form opens with. */
export const DEFAULT_ANSWERS: SetupAnswers = { products: 'keep', categories: 'add', more: 'gaps', depth: '2' };

/** One choice on a row: what it says on the button, and the line under the row once it is picked. */
export type FormChoice = { value: string; label: string; says: string; isDanger: boolean };

/** One row of the form. */
export type FormRow = { key: keyof SetupAnswers; label: string; hint: string; choices: FormChoice[] };

/** What the form needs to know about the store. */
export type StoreFacts = {
    /** The merchant's own products, or null when the store cannot say or remove them. */
    ownProducts: number | null;
    /** The store's own categories, its default one left out. */
    ownCategories: number;
    /** Whether the store can make and delete categories for the screen. */
    canChange: boolean;
    /** How many categories FFL Monkey's tree makes at one, two and three levels. */
    oursCounts: [number, number, number];
    /** The store's platform, whose words a removal is said in; absent reads WooCommerce. */
    platform?: PortalHost['platform'];
};

/**
 * The rows that apply to this store, in order: its own products, its categories, then new categories or the depth of ours.
 *
 * @param facts What the form knows about the store.
 * @param answers The answers so far.
 * @returns The rows.
 */
export function formRows(facts: StoreFacts, answers: SetupAnswers): FormRow[] {
    const rows: FormRow[] = [];

    if (facts.ownProducts !== null && facts.ownProducts > 0) rows.push(productsRow(facts.ownProducts, facts.platform));
    if (facts.ownCategories > 0) rows.push(categoriesRow(facts));
    if (!facts.canChange) return rows;

    rows.push(effectiveAnswers(facts, answers).categories === 'keep' ? moreRow() : depthRow(facts.oursCounts));

    return rows;
}

/**
 * The answers as they apply to this store: a store with no categories of its own has only FFL Monkey's, and one that cannot change keeps its products.
 *
 * @param facts What the form knows about the store.
 * @param answers The answers given.
 * @returns The answers that count.
 */
export function effectiveAnswers(facts: StoreFacts, answers: SetupAnswers): SetupAnswers {
    const categories = facts.ownCategories === 0 ? 'add' : !facts.canChange && answers.categories === 'replace' ? 'add' : answers.categories;
    const products = facts.ownProducts !== null && facts.ownProducts > 0 ? answers.products : 'keep';

    return { ...answers, categories, products, more: facts.canChange ? answers.more : 'none' };
}

/**
 * Whether saving removes anything from the store.
 *
 * @param answers The answers that count.
 * @returns True when the merchant's products or categories go.
 */
export function removesAnything(answers: SetupAnswers): boolean {
    return answers.products === 'remove' || answers.categories === 'replace';
}

/**
 * The row for the merchant's own products.
 *
 * @param count How many there are.
 * @param platform The store's platform: Magento disables them, WordPress trashes them.
 * @returns The row.
 */
function productsRow(count: number, platform: PortalHost['platform'] = 'woocommerce'): FormRow {
    return {
        key: 'products',
        label: t('Your own products'),
        hint: tn('{count} you added yourself', '{count} you added yourself', count, { count: count.toLocaleString('en-US') }),
        choices: [
            { value: 'keep', label: t('Keep them'), says: t('They stay as they are.'), isDanger: false },
            {
                value: 'remove',
                label: t('Remove them'),
                says: platform === 'magento'
                    ? t('Disabled: they stay in Magento, off your storefront, until you enable them. We don’t back them up: make your own backup first.')
                    : t('Moved to the WordPress trash, where WordPress keeps them for 30 days. We don’t back them up: make your own backup first.'),
                isDanger: true,
            },
        ],
    };
}

/**
 * The row for the store's categories; replacing them is offered only where the store can delete them.
 *
 * @param facts What the form knows about the store.
 * @returns The row.
 */
function categoriesRow(facts: StoreFacts): FormRow {
    const choices: FormChoice[] = [
        { value: 'keep', label: t('Keep mine'), says: t('We file our products into your categories.'), isDanger: false },
        { value: 'add', label: t('Add FFL Monkey’s'), says: t('We add our categories next to yours.'), isDanger: false },
    ];

    if (facts.canChange) {
        choices.push({
            value: 'replace',
            label: t('Replace with FFL Monkey’s'),
            says: t('Yours are deleted for good. We don’t back them up: make your own backup first.'),
            isDanger: true,
        });
    }

    return {
        key: 'categories',
        label: t('Your categories'),
        hint: tn('{count} in your store today', '{count} in your store today', facts.ownCategories, { count: facts.ownCategories.toLocaleString('en-US') }),
        choices,
    };
}

/**
 * The row for new categories beside the store's own.
 *
 * @returns The row.
 */
function moreRow(): FormRow {
    return {
        key: 'more',
        label: t('New categories'),
        hint: t('for products none of yours fits'),
        choices: [
            { value: 'none', label: t('None'), says: t('Everything goes into the closest of yours.'), isDanger: false },
            { value: 'gaps', label: t('Where nothing fits'), says: t('Only for products none of yours suits.'), isDanger: false },
            { value: 'kinds', label: t('A full set'), says: t('Also a subcategory for each kind, like Rifles › Bolt-Action.'), isDanger: false },
        ],
    };
}

/**
 * The row for how deep FFL Monkey's categories go, each choice saying how many it makes.
 *
 * @param counts How many categories at one, two and three levels.
 * @returns The row.
 */
function depthRow(counts: [number, number, number]): FormRow {
    const says = (count: number, example: string) => tn('{count} category, like {example}.', '{count} categories, like {example}.', count, { count: count.toLocaleString('en-US'), example });

    return {
        key: 'depth',
        label: t('Menu depth'),
        hint: t('how many levels of ours'),
        choices: [
            { value: '1', label: t('One level'), says: says(counts[0], 'Rifles'), isDanger: false },
            { value: '2', label: t('Two levels'), says: says(counts[1], 'Rifles › Bolt-Action'), isDanger: false },
            { value: '3', label: t('Three levels'), says: says(counts[2], 'Rifles › Modern Sporting › AR-15'), isDanger: false },
        ],
    };
}
