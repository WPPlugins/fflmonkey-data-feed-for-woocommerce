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
import { priceWords, type PriceFields } from './price-shape';
import { namesOf, type ProductScope, type ScopeOptions } from './product-scope';
import { t, tn } from '../../i18n/index';

/**
 * The name a rule gets when none is typed: "Handguns & Rifles, Glock: 15% above cost", or "12 listed products: ..." for a list.
 *
 * @param scope Which products the rule names.
 * @param fields The price, or null before one is typed.
 * @param options The vocabularies the names come from.
 * @returns The name.
 */
export function autoNameFor(scope: ProductScope, fields: PriceFields | null, options: ScopeOptions): string {
    const who = [
        axisNames(scope.categories, options.categories),
        axisNames(scope.manufacturers, options.manufacturers),
        axisNames(scope.distributors, options.distributors),
        axisNames(scope.product_classes, options.productClasses),
    ].filter((words): words is string => words !== null);

    const what = fields ? priceWords(fields) : t('new rule');

    return `${who.length ? who.join(', ') : listWords(scope.upcs.length)}: ${what}`;
}

/**
 * What a rule names when it names no category, brand, distributor or kind: the products listed, or everything.
 *
 * @param listed How many UPCs it lists.
 * @returns "12 listed products", or "Everything".
 */
function listWords(listed: number): string {
    if (listed === 0) return t('Everything');

    return tn('{count} listed product', '{count} listed products', listed, { count: listed.toLocaleString('en-US') });
}

/**
 * One axis in the name: the first two names joined with "&", then how many more.
 *
 * @param values The picked values.
 * @param options The options the names come from.
 * @returns The words, or null when nothing is picked.
 */
function axisNames(values: TriggerValue[], options: TriggerOption[]): string | null {
    if (values.length === 0) return null;
    const names = namesOf(values, options);
    return names.length > 2 ? `${names.slice(0, 2).join(' & ')} +${names.length - 2}` : names.join(' & ');
}
