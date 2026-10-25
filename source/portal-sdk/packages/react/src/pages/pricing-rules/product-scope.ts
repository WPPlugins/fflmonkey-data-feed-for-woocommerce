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

import type { TriggerOption, TriggerValue } from '../../components/trigger-set-editor';
import { t } from '../../i18n/index';

/** "Which products?" as the rule stores it: the ids and slugs on each axis, the UPCs, and the cost band. */
export type ProductScope = {
    categories: number[];
    manufacturers: number[];
    product_classes: number[];
    distributors: string[];
    upcs: string[];
    from_price: number | null;
    to_price: number | null;
};

/** The vocabularies the axes pick from. */
export type ScopeOptions = {
    categories: TriggerOption[];
    manufacturers: TriggerOption[];
    productClasses: TriggerOption[];
    distributors: TriggerOption[];
    isLoading: boolean;
};

/**
 * What an axis button says: "Category", "Category: Handguns, Rifles", or "Category: 4 picked".
 *
 * @param label The axis name.
 * @param values The picked values.
 * @param options The options the names come from.
 * @returns The button's words.
 */
export function axisSummary(label: string, values: TriggerValue[], options: TriggerOption[]): string {
    if (values.length === 0) return label;
    if (values.length > 2) return t('{label}: {count} picked', { label, count: values.length });
    return `${label}: ${namesOf(values, options).join(', ')}`;
}

/**
 * Display names for picked values, falling back to the id the way the picker's "unknown" chip does.
 *
 * @param values The picked values.
 * @param options The options the names come from.
 * @returns One name per value, in order.
 */
export function namesOf(values: TriggerValue[], options: TriggerOption[]): string[] {
    const byValue = new Map(options.map(option => [String(option.value), option.label]));
    return values.map(value => byValue.get(String(value)) ?? `#${value}`);
}
