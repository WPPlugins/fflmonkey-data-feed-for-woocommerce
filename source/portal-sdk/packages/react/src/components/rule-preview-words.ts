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

import type { RuleImpactPreview } from './rule-preview-types';

/**
 * A count with the viewer's own thousands separator.
 *
 * @param value The number to write.
 * @returns The number as the viewer's locale writes it.
 */
export function formatCount(value: number): string {
    return value.toLocaleString();
}

/**
 * A count with a trailing "+" when the preview stopped counting.
 *
 * @param count The number the preview reached.
 * @param isCapped Whether the preview stopped before the end.
 * @returns The count, with "+" when capped.
 */
export function cappedCount(count: number, isCapped: boolean): string {
    return formatCount(count) + (isCapped ? '+' : '');
}

/**
 * How many products an only-show draft would stop publishing.
 *
 * @param preview The preview the server answered.
 * @returns The catalogue minus the matched products, never below zero.
 */
export function hiddenByOnlyShow(preview: RuleImpactPreview): number {
    return Math.max(preview.catalog_count - preview.scope_count, 0);
}

/**
 * Why a product is not in the store, in the merchant's words.
 *
 * @param reason The `hidden_reason` the preview gave.
 * @returns A short phrase for the reason.
 */
export function hiddenReasonWords(reason: string | null): string {
    switch (reason) {
        case 'restricted':
            return t('your restrictions');
        case 'no_price':
            return t('no wholesale price');
        case 'not_published':
            return t('retired');
        case 'no_image':
            return t('no picture yet');
        case 'no_offers':
        default:
            return t('nobody has stock');
    }
}
