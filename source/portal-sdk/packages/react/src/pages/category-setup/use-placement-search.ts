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

import { useMemo, useState } from 'react';

import { searchSold } from './placement-search';
import type { SoldDepartment } from './sold-tree';

/**
 * The search above the placement table: what is typed, the rows it leaves, and the departments it opens.
 *
 * @param sold What the store sells.
 * @param open Opens departments, so a matching kind shows.
 * @returns The search, its handler, the rows to show, and whether nothing matches.
 */
export function usePlacementSearch(sold: readonly SoldDepartment[], open: (slugs: readonly string[]) => void) {
    const [query, setQuery] = useState('');
    const result = useMemo(() => searchSold(sold, query), [sold, query]);

    const search = (next: string) => {
        setQuery(next);
        open(searchSold(sold, next).opened);
    };

    return { query, search, rows: result.rows, hasNoMatch: query.trim() !== '' && result.rows.length === 0 };
}
