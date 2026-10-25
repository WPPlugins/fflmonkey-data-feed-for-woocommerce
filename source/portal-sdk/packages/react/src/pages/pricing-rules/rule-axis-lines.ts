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
import { dollars } from './price-shape';
import { axisSummary, type ScopeOptions } from './product-scope';
import { t, tn } from '../../i18n/index';

/**
 * What a rule narrows to, one line per axis: "Category: Handguns", "Brand: 3 picked", "Costs you $100 or more".
 *
 * @param rule The rule.
 * @param options The vocabularies the names come from.
 * @returns The lines, none for a rule that names everything.
 */
export function ruleAxisLines(rule: PricingRule, options: ScopeOptions): string[] {
    const lines: string[] = [];
    if (rule.categories.length) lines.push(axisSummary(t('Category'), rule.categories, options.categories));
    if (rule.manufacturers.length) lines.push(axisSummary(t('Brand'), rule.manufacturers, options.manufacturers));
    if (rule.distributors.length) lines.push(axisSummary(t('Distributor'), rule.distributors, options.distributors));
    if (rule.product_classes.length) {
        lines.push(axisSummary(t('Product class'), rule.product_classes, options.productClasses));
    }
    if (rule.upcs.length) lines.push(tn('{count} specific product', '{count} specific products', rule.upcs.length));
    if (rule.from_price !== null || rule.to_price !== null) lines.push(costBandWords(rule));

    return lines;
}

/**
 * The cost band in words: both ends, or whichever end is set.
 *
 * @param rule A rule with at least one end of the band.
 * @returns The words.
 */
function costBandWords(rule: PricingRule): string {
    if (rule.from_price !== null && rule.to_price !== null) {
        return t('Costs you {from} to {to}', { from: dollars(rule.from_price), to: dollars(rule.to_price) });
    }
    if (rule.from_price !== null) return t('Costs you {amount} or more', { amount: dollars(rule.from_price) });

    return t('Costs you up to {amount}', { amount: dollars(rule.to_price as number) });
}
