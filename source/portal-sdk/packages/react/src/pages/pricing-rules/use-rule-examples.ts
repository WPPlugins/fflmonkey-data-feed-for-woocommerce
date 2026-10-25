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

import { useMemo } from 'react';

import type { RuleImpactPreview } from '../../components/rule-preview';
import type { PricingRule } from './api';
import { exampleRowsOf, type ExampleRow } from './example-rows';
import type { PriceFields } from './price-shape';

/**
 * The rows under Examples for the latest preview, and whether any of them was raised to MAP.
 *
 * @param preview The latest preview, or null before the first.
 * @param initialId The rule being edited, or null for a new one.
 * @param rules The licence's rules, to name the one that takes a product first.
 * @param fields The draft's price, or null before one is typed.
 * @param isFloorOn Whether the MAP floor applies to this rule.
 * @returns The rows, empty before the first preview, and the raised flag.
 */
export function useRuleExamples(
    preview: RuleImpactPreview | null,
    initialId: number | null,
    rules: PricingRule[],
    fields: PriceFields | null,
    isFloorOn: boolean,
) {
    const byId = useMemo(() => new Map(rules.map(rule => [rule.id, rule])), [rules]);

    if (preview === null) return { rows: [] as ExampleRow[], isAnyRaised: false };

    const rows = exampleRowsOf(preview, initialId, byId, fields, isFloorOn);

    return { rows, isAnyRaised: rows.some(row => row.isAtMap) };
}
