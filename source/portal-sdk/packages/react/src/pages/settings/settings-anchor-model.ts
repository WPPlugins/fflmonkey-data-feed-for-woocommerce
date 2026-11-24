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

/** The parts of Settings, top to bottom: the plan, the FastBound add-on's, the store, the connection. */
export type SettingsPart = 'plan' | 'fastbound' | 'store' | 'connection';

/** The address's query parameter that names a part of Settings. */
export const SECTION_PARAM = 'section';

/** The part each section name opens at, including the names the page's earlier sections had. */
const PART_FOR_SECTION: Readonly<Record<string, SettingsPart>> = {
    plan: 'plan',
    fastbound: 'fastbound',
    updates: 'store',
    products: 'store',
    store: 'store',
    connection: 'connection',
};

/**
 * The part an address's query names.
 *
 * @param search The address's query string.
 * @returns The part, or null when the address names none, or one Settings does not have.
 */
export function partFromSearch(search: string): SettingsPart | null {
    const named = new URLSearchParams(search).get(SECTION_PARAM);

    if (named === null || !Object.hasOwn(PART_FOR_SECTION, named)) return null;

    return PART_FOR_SECTION[named];
}
