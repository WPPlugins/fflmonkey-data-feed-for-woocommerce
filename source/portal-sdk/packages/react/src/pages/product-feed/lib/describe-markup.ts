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

import { t, tx } from '../../../i18n/index';
import type { PriceExplanation } from '../api';

type PricingRuleFired = NonNullable<PriceExplanation['rule']>;

/**
 * The price a rule's markup is applied to, in words.
 *
 * @param base The rule's base.
 * @returns The words, such as "your cost".
 */
function baseLabel(base: PricingRuleFired['apply_markup_price_to']): string {
    const labels: Record<PricingRuleFired['apply_markup_price_to'], string> = {
        cost: t('your cost'),
        msrp: tx('markup base', 'MSRP'),
        map_then_cost: t('MAP, falling back to cost'),
        map_then_msrp: t('MAP, falling back to MSRP'),
    };

    return labels[base];
}

/**
 * A rule's markup in words: "Adds 22% on your cost", "Takes 10% off MSRP", "Publishes MAP, falling back to cost unchanged".
 * The verb carries the sign, so the figures are unsigned.
 *
 * @param rule The rule that fired.
 * @returns The sentence.
 */
export function describeMarkup(rule: PricingRuleFired): string {
    const base = baseLabel(rule.apply_markup_price_to);
    const isDiscount = (rule.markup_percentage ?? 0) < 0 || (rule.markup_value_fixed ?? 0) < 0;

    const parts: string[] = [];
    if (rule.markup_percentage !== null && rule.markup_percentage !== 0) {
        parts.push(`${Math.abs(rule.markup_percentage)}%`);
    }
    if (rule.markup_value_fixed !== null && rule.markup_value_fixed !== 0) {
        parts.push(`$${Math.abs(rule.markup_value_fixed).toFixed(2)}`);
    }

    if (parts.length === 0) {
        return t('Publishes {base} unchanged', { base });
    }

    const amount = parts.join(' + ');

    return isDiscount ? t('Takes {amount} off {base}', { amount, base }) : t('Adds {amount} on {base}', { amount, base });
}
