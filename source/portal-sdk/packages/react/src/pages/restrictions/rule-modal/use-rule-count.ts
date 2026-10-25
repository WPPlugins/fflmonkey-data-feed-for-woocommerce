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

import { useListRestrictionMatchesQuery, type RestrictionMatchesBody } from '../api';
import { matchBody, type Draft } from '../exclusion';
import { useDebounced } from '../use-debounced';

/**
 * How many products the conditions match, counted once they stop changing.
 *
 * @param draft The draft the conditions describe.
 * @param isReady False while a condition is incomplete, which skips the count.
 * @param editingId The saved exclusion being changed, or null.
 * @returns The count once known (undefined while counting or skipped).
 */
export function useRuleCount(draft: Draft, isReady: boolean, editingId: number | null): number | undefined {
    const key = isReady ? JSON.stringify({ ...matchBody(draft), except_id: editingId, page: 1, per_page: 1 }) : '';
    const settledKey = useDebounced(key, 400);
    const isSettled = settledKey !== '' && settledKey === key;
    const { currentData } = useListRestrictionMatchesQuery(isSettled ? (JSON.parse(settledKey) as RestrictionMatchesBody) : matchBody(draft), { skip: !isSettled });

    return isSettled ? currentData?.summary.matched : undefined;
}
