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

import type { Resolved } from '../paste-model';
import { EMPTY_DRAFT, countValue, describe, type ExclusionOptions } from '../exclusion';
import { stockOf, type Condition, type RuleForm } from './rule-model';
import { t, tn } from '../../../i18n/index';

/** How many codes that found nothing are named before the rest are counted. */
const MISSING_SHOWN = 8;

/**
 * The footer's line for the conditions: how many products they leave out.
 *
 * @param isReady True when every condition says enough to count.
 * @param count The count, or undefined while it is being taken.
 * @returns "Leaves out 412 products", "Counting…", or '' while a condition is unfinished.
 */
export function matchCountWords(isReady: boolean, count: number | undefined): string {
    if (!isReady) return '';
    if (count === undefined) return t('Counting…');

    return tn('Leaves out {count} product', 'Leaves out {count} products', count, countValue(count));
}

/**
 * Why the stock condition cannot be saved, once a number is typed.
 *
 * @param conditions The form's conditions.
 * @returns "No product has less than 0 in stock…", the whole-number line, or '' when the stock is fine, empty or not asked.
 */
export function stockHintWords(conditions: Condition[]): string {
    const typed = conditions.find(condition => condition.field === 'stock')?.amount.trim() ?? '';
    if (typed === '' || stockOf(typed) !== null) return '';
    if (Number(typed) <= 0) return t('No product has less than {amount} in stock, so this would leave nothing out. Enter 1 or more.', { amount: typed });

    return t('Stock is counted in whole items. Enter a whole number, 1 or more.');
}

/**
 * The footer's line for a pasted list: how many of its codes found a product.
 *
 * @param codes The codes in the box.
 * @param resolved What they came to, or null until looked up.
 * @param hasFailed True when the lookup failed.
 * @returns The line.
 */
export function listCountWords(codes: string[], resolved: Resolved | null, hasFailed: boolean): string {
    if (codes.length === 0) return t('Nothing pasted yet.');
    if (hasFailed) return t('Could not look those codes up.');
    if (resolved === null) return tn('Looking up {count} code…', 'Looking up {count} codes…', codes.length, countValue(codes.length));

    const found = codes.length - resolved.missing.length;

    return t('{found} of {count} found a product', { found: found.toLocaleString('en-US'), count: codes.length.toLocaleString('en-US') });
}

/**
 * The codes that found nothing, which saving leaves off.
 *
 * @param resolved What the codes came to, or null.
 * @returns "Not found, left off: 123, 456 and 3 more", or '' when every code found a product.
 */
export function missingWords(resolved: Resolved | null): string {
    if (resolved === null || resolved.missing.length === 0) return '';

    const shown = resolved.missing.slice(0, MISSING_SHOWN).join(', ');
    const rest = resolved.missing.length - MISSING_SHOWN;
    const codes = rest > 0 ? t('{codes} and {count} more', { codes: shown, count: rest }) : shown;

    return t('Not found, left off: {codes}', { codes });
}

/**
 * What a saved exclusion holds that the modal does not show, which saving keeps.
 *
 * @param form The form.
 * @param options The names behind the ids.
 * @returns "Also kept: only from lipseys", or '' when it holds nothing more.
 */
export function keptWords(form: RuleForm, options: ExclusionOptions): string {
    const kept = form.mode === 'list' ? { ...form.kept, upcs: [], skus: [] } : form.kept;
    if (kept.distributor_slugs.length === 0 && kept.upcs.length === 0 && kept.skus.length === 0) return '';

    const conditions = describe({ ...EMPTY_DRAFT, ...kept }, options);

    return t('Also kept: {conditions}', { conditions: conditions.charAt(0).toLowerCase() + conditions.slice(1) });
}
