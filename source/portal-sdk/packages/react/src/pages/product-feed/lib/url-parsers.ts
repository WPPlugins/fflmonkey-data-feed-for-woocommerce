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

import type { PricingRuleFilterValue, VisibilityFilter } from '../api';

/** Every visibility slice the API accepts; anything else in a URL reads as no filter. */
const VISIBILITY_VALUES: readonly VisibilityFilter[] = [
    'all',
    'in_store',
    'hidden',
    'restricted',
    'no_offers',
    'no_price',
    'not_published',
    'no_image',
];

/**
 * Positive ids from a list parameter, falling back to its singular form.
 * Reads both `7,9,12` and a repeated key, and drops anything that is not a positive integer.
 *
 * @param params The URL's query string.
 * @param plural The list parameter, such as `manufacturer_ids`.
 * @param singular The older single-value parameter, such as `manufacturer_id`.
 * @returns The distinct ids, in the order they appear.
 */
export function parseIdList(params: URLSearchParams, plural: string, singular: string): number[] {
    const entries = params.getAll(plural).length > 0 ? params.getAll(plural) : params.getAll(singular);
    const ids = new Set<number>();

    for (const entry of entries) {
        for (const part of entry.split(',')) {
            const id = parsePositiveInt(part.trim());
            if (id !== null) ids.add(id);
        }
    }

    return [...ids];
}

/**
 * The "Priced by" axis: positive rule ids, plus the literal `default`, which is case-sensitive.
 *
 * @param params The URL's query string.
 * @returns The distinct values, in the order they appear.
 */
export function parsePricingRules(params: URLSearchParams): PricingRuleFilterValue[] {
    const values = new Set<PricingRuleFilterValue>();

    for (const entry of params.getAll('pricing_rules')) {
        for (const rawPart of entry.split(',')) {
            const part = rawPart.trim();
            if (part === 'default') {
                values.add('default');
                continue;
            }
            const id = parsePositiveInt(part);
            if (id !== null) values.add(id);
        }
    }

    return [...values];
}

/**
 * A positive integer, or null for anything else.
 *
 * @param value The raw parameter value.
 * @returns The integer, or null when the value is empty, not a number, zero, negative or fractional.
 */
export function parsePositiveInt(value: string | null): number | null {
    if (value === null || value === '') return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0 || !Number.isInteger(parsed)) return null;

    return parsed;
}

/**
 * A visibility slice the API accepts, or null.
 *
 * @param value The raw `visibility` parameter.
 * @returns The slice, or null when the value is absent or unknown.
 */
export function parseVisibility(value: string | null): VisibilityFilter | null {
    if (value === null) return null;

    return (VISIBILITY_VALUES as readonly string[]).includes(value) ? (value as VisibilityFilter) : null;
}
