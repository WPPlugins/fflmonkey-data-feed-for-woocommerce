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

/** Where the merchant was on a list when they opened one of its records. */
export type ListPlace = {
    /** The list's search, with its `?`, when the record was opened. */
    search: string;
    /** How far the window was scrolled. */
    scrollTop: number;
    /** The record that was opened. */
    recordId: string;
};

/** The router state a list's row link sets on the record page it opens. */
export const OPENED_FROM_LIST = { openedFromList: true } as const;

/** One place per list, by the list's path, for this page's life. */
const places = new Map<string, ListPlace>();

/**
 * Remembers where the merchant was on a list as they leave it for a record.
 *
 * @param listPath The list's path.
 * @param place The search, the scroll and the record opened.
 */
export function rememberListPlace(listPath: string, place: ListPlace): void {
    places.set(listPath, place);
}

/**
 * The place remembered for a list, when the list is back at the search it was left at.
 *
 * @param listPath The list's path.
 * @param search The list's search now, with its `?`.
 * @returns The place, or null when none is remembered or the search differs.
 */
export function findListPlace(listPath: string, search: string): ListPlace | null {
    const place = places.get(listPath);

    return place !== undefined && place.search === search ? place : null;
}

/**
 * Forgets a list's place once the list is back at it.
 *
 * @param listPath The list's path.
 */
export function forgetListPlace(listPath: string): void {
    places.delete(listPath);
}

/**
 * Whether a record page was opened from its list's row, so the list is the page before it.
 *
 * @param state The router's location state.
 * @returns True when the row link set `OPENED_FROM_LIST`.
 */
export function wasOpenedFromList(state: unknown): boolean {
    return typeof state === 'object' && state !== null && (state as { openedFromList?: unknown }).openedFromList === true;
}
