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

import type { ReactNode } from 'react';

import type { PreviewSample } from '../../components/rule-preview';
import type { PricingRule } from './api';
import type { PriceFields } from './price-shape';
import { numberOf } from './rule-numbers';
import { t, tNodes } from '../../i18n/index';

/**
 * Why a product this rule matches is priced by something else: a rule above it, in-house stock, a missing MAP or MSRP, or nothing.
 *
 * @param sample The product the preview tried.
 * @param byId The licence's rules by id.
 * @param fields The draft's price, or null before one is typed.
 * @returns The reason, as words with the other rule's name in bold.
 */
export function whyNotThisRule(
    sample: PreviewSample,
    byId: Map<number, PricingRule>,
    fields: PriceFields | null,
): ReactNode {
    const otherRule = sample.after.applied_rule_id !== null ? byId.get(sample.after.applied_rule_id) : undefined;
    if (otherRule) {
        return (
            <>
                {tNodes('Your {rule} rule is checked first and prices this.', { rule: <strong>{otherRule.name}</strong> })}
            </>
        );
    }

    if (sample.after.sourced_from === 'in_house') return t('Your own stock: you set its price yourself.');

    const costPrice = numberOf(sample.after.cost_price);
    const mapPrice = numberOf(sample.after.map_price);
    if (fields?.apply_only_when_has_map && (mapPrice === null || (costPrice !== null && mapPrice <= costPrice))) {
        return t('It has no MAP above your cost, so your other rules price it.');
    }
    if (fields?.apply_only_when_has_msrp && sample.after.msrp_price == null) {
        return t('It has no MSRP, so your other rules price it.');
    }

    return t('No rule prices this, so your default margin does.');
}
