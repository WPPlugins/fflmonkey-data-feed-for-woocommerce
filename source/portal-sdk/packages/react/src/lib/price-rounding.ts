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

import { t } from '../i18n/index';

/* The `price_rounding` setting as the backend applies it: under 1 is an ending rounded up to, 1 or more a step rounded to the nearest of, never zero. For examples on screen only. */

/**
 * The rule as a positive number.
 *
 * @param value The setting's value, in any type.
 * @returns The number, or null for "no rounding" (unset, empty, zero, negative, junk).
 */
export function roundingRule(value: unknown): number | null {
    const text = ruleText(value);

    if (!/^\d+(\.\d+)?$/.test(text)) return null;

    const rule = Number.parseFloat(text);

    return rule > 0 ? rule : null;
}

/**
 * The setting's value as trimmed text.
 *
 * @param value The setting's value, in any type.
 * @returns The text, or an empty string for anything but a number or a string.
 */
function ruleText(value: unknown): string {
    if (typeof value === 'number') return String(value);
    if (typeof value === 'string') return value.trim();

    return '';
}

/**
 * A price after the rule, as the store would get it.
 *
 * @param price The price before rounding.
 * @param value The setting's value.
 * @returns The rounded price, to the cent.
 */
export function applyRounding(price: number, value: unknown): number {
    const rule = roundingRule(value);

    if (rule === null) return price;

    if (rule < 1) {
        const ending = Math.floor(rule * 100 + 1e-6) / 100;
        const candidate = Math.floor(price) + ending;

        return roundToCents(candidate < price - 1e-9 ? candidate + 1 : candidate);
    }

    const rounded = Math.floor(price / rule + 0.5) * rule;

    return roundToCents(price > 0 && rounded <= 0 ? rule : rounded);
}

/**
 * The rule in words, lower case, for a sentence.
 *
 * @param value The setting's value.
 * @returns "no rounding", "prices end in .99", "rounded to the dollar" or "rounded to the nearest $5".
 */
export function roundingWords(value: unknown): string {
    const rule = roundingRule(value);

    if (rule === null) return t('no rounding');
    if (rule < 1) return t('prices end in .{cents}', { cents: String(Math.round(rule * 100)).padStart(2, '0') });
    if (rule === 1) return t('rounded to the dollar');

    return t('rounded to the nearest {amount}', { amount: `$${rule}` });
}

/**
 * A number to two decimals.
 *
 * @param amount The number.
 * @returns The number rounded to the cent.
 */
function roundToCents(amount: number): number {
    return Math.round(amount * 100) / 100;
}
