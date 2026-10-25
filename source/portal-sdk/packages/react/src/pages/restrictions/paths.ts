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

/** The exclusions list. */
export const RESTRICTIONS_LIST_PATH = '/data-feed/restrictions';

/** A fresh exclusion. */
export const NEW_RESTRICTION_PATH = '/data-feed/restrictions/new';

/**
 * The page of one saved exclusion.
 *
 * @param id The exclusion's id.
 * @returns The route to its editor.
 */
export function restrictionPath(id: number): string {
    return `/data-feed/restrictions/${id}`;
}

/**
 * Whether a path is the Exclusions screen: the list, or a new or saved exclusion open in its modal over the list.
 *
 * @param pathname The screens' own path.
 * @returns True on the list or one of its exclusions.
 */
export function isExclusionsPath(pathname: string): boolean {
    return pathname === RESTRICTIONS_LIST_PATH || pathname.startsWith(`${RESTRICTIONS_LIST_PATH}/`);
}
