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

import { t, tn } from '../i18n/index';

/** The pages that wait for the store's first distributor. */
export type GatedPage = 'categories' | 'pricing' | 'exclusions' | 'feed';

/** One numbered step on the card: what to do, and what it does. */
export type GateStep = { title: string; detail: string };

/** What a gated page says: its title, what it does once a distributor is on, its three steps, and what saved work is kept. */
export type GateWords = { title: string; sentence: string; steps: GateStep[]; kept: string };

/**
 * The gate's words for one page.
 *
 * @param page       The page.
 * @param savedCount How much the page has saved (placements, rules or advanced exclusions); 0 says nothing is kept.
 * @returns The title, the sentence, the steps and the kept line, empty when nothing is saved.
 */
export function gateWords(page: GatedPage, savedCount: number): GateWords {
    switch (page) {
        case 'categories':
            return categoriesWords(savedCount);
        case 'pricing':
            return pricingWords(savedCount);
        case 'exclusions':
            return exclusionsWords(savedCount);
        case 'feed':
            return feedWords();
    }
}

/**
 * The first step every page shares, with what a distributor brings to that page.
 *
 * @param detail What the chosen distributor brings.
 * @returns The step.
 */
function chooseStep(detail: string): GateStep {
    return { title: t('Choose a distributor.'), detail };
}

/**
 * Categories mapping's words.
 *
 * @param savedCount The placements saved.
 * @returns The words.
 */
function categoriesWords(savedCount: number): GateWords {
    return {
        title: t('Your categories'),
        sentence: t('Your categories come from what your distributors carry. Once one is on, this page works in three steps.'),
        steps: [
            chooseStep(t('The departments it carries are listed here.')),
            { title: t('Choose how your categories are laid out.'), detail: t('Keep your own, add ours beside them, or replace yours with ours, and how many levels deep.') },
            { title: t('Check where each department goes, then Save.'), detail: t('Its products are filed there in your store, and you can change any place later.') },
        ],
        kept: savedCount > 0 ? t('The places you chose before are kept, and used once a distributor is on.') : '',
    };
}

/**
 * Pricing rules' words.
 *
 * @param savedCount The rules saved.
 * @returns The words.
 */
function pricingWords(savedCount: number): GateWords {
    return {
        title: t('Pricing rules'),
        sentence: t('Pricing rules set the price of what your distributors carry. Once one is on, this page works in three steps.'),
        steps: [
            chooseStep(t('Your prices start from what it charges you, its MSRP or its MAP.')),
            { title: t('Set your default margin.'), detail: t('Products no rule names sell at your cost plus this margin.') },
            { title: t('Add rules for the exceptions.'), detail: t('A category, a brand or a cost band at its own price. The first rule from the top that fits prices it.') },
        ],
        kept: savedCount > 0
            ? tn(
                'Your store-wide pricing and your {count} rule are kept, and used once a distributor is on.',
                'Your store-wide pricing and your {count} rules are kept, and used once a distributor is on.',
                savedCount,
            )
            : '',
    };
}

/**
 * Exclusions' words.
 *
 * @param savedCount The advanced exclusions saved.
 * @returns The words.
 */
function exclusionsWords(savedCount: number): GateWords {
    return {
        title: t('Exclusions'),
        sentence: t("Exclusions decide which of your distributors' products reach your store. Once one is on, this page works in three steps."),
        steps: [
            chooseStep(t('Everything it has in stock comes to your store.')),
            { title: t('Turn off the departments you do not sell.'), detail: t('Each department your distributors carry gets a switch here.') },
            { title: t('Leave out the rest by rule.'), detail: t('One brand, low stock, a cost, or a list of UPCs or SKUs.') },
        ],
        kept: savedCount > 0
            ? tn(
                'Your {count} advanced exclusion is kept, and used once a distributor is on.',
                'Your {count} advanced exclusions are kept, and used once a distributor is on.',
                savedCount,
            )
            : '',
    };
}

/**
 * Product feed's words; nothing on it is saved, so nothing is kept.
 *
 * @returns The words.
 */
function feedWords(): GateWords {
    return {
        title: t('Product feed'),
        sentence: t('Your product feed lists what your distributors carry, at your prices. Once one is on, it fills by itself.'),
        steps: [
            chooseStep(t('Its products appear here after its first sync.')),
            { title: t('See each product at your price.'), detail: t('With your cost, its stock, and whether it is in your store.') },
            { title: t('Open one to see why.'), detail: t('Where it comes from, which rule priced it, and what changed.') },
        ],
        kept: '',
    };
}
