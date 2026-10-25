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

import { t } from '../../../i18n/index';

/** One specification: its label and its value, both as shown. */
export type SpecificationRow = [string, string];

/** The specs a merchant checks first, in order; both spellings, because distributors disagree on the separator. */
const LEAD_ORDER = [
    'caliber',
    'capacity',
    'barrel-length',
    'barrel_length',
    'action-type',
    'action_type',
    'action',
];

/** How many lead specs come first. */
const LEAD_LIMIT = 4;

/**
 * Every specification a product carries, as one list: the lead specs first, then the dimensions,
 * the weight, and the remaining attributes, each label once.
 *
 * @param attributes The product's attributes, by key.
 * @param dimensions The product's dimensions, by key.
 * @param weight The product's weight in pounds, or null.
 * @returns The rows to show, in order.
 */
export function buildSpecificationRows(
    attributes: Record<string, unknown>,
    dimensions: Record<string, unknown>,
    weight: string | null,
): SpecificationRow[] {
    const { leadRows, consumedKeys } = leadSpecifications(attributes);
    const skippedKeys = new Set<string>([...consumedKeys, 'resume', 'weight', ...Object.keys(dimensions)]);

    const rows: SpecificationRow[] = [
        ...leadRows,
        ...Object.entries(dimensions).map(([key, value]): SpecificationRow => [humanize(key), String(value)]),
        ...(weight ? ([[t('Weight'), `${weight} lb`]] as SpecificationRow[]) : []),
        ...Object.entries(attributes)
            .filter(([key]) => !skippedKeys.has(key))
            .map(([key, value]): SpecificationRow => [humanize(key), formatAttributeValue(value)]),
    ];

    return uniqueByLabel(rows);
}

/**
 * The lead specs the product has, up to the limit, and which keys they used.
 *
 * @param attributes The product's attributes, by key.
 * @returns The lead rows and the keys they consumed.
 */
function leadSpecifications(attributes: Record<string, unknown>): { leadRows: SpecificationRow[]; consumedKeys: Set<string> } {
    const leadRows: SpecificationRow[] = [];
    const consumedKeys = new Set<string>();

    for (const key of LEAD_ORDER) {
        if (leadRows.length >= LEAD_LIMIT) break;
        const value = attributes[key];
        if (value !== null && value !== undefined && value !== '') {
            leadRows.push([humanize(key), String(value)]);
            consumedKeys.add(key);
        }
    }

    return { leadRows, consumedKeys };
}

/**
 * An attribute value as text; a structured value is serialised.
 *
 * @param value The attribute's value.
 * @returns The text.
 */
function formatAttributeValue(value: unknown): string {
    return typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
}

/**
 * The rows with each label kept once, the first occurrence winning.
 *
 * @param rows The rows in order.
 * @returns The rows without repeated labels.
 */
function uniqueByLabel(rows: SpecificationRow[]): SpecificationRow[] {
    const seenLabels = new Set<string>();

    return rows.filter(([label]) => !seenLabels.has(label) && seenLabels.add(label));
}

/**
 * An attribute key as a label: separators to spaces, camel case split, inch units bracketed, each word capitalised.
 *
 * @param key The attribute key, such as `barrel-length`.
 * @returns The label, such as `Barrel Length`.
 */
export function humanize(key: string): string {
    return key
        .replace(/[-_]+/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\binches\b/g, '(in)')
        .replace(/\bin\b$/i, '(in)')
        .replace(/\b\w/g, character => character.toUpperCase())
        .trim();
}
