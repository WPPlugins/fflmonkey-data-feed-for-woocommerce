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

import type { SoldDepartment } from '../category-setup/sold-tree';

/** At most this many names drop onto the shelf; the title still counts them all. */
const SHELF_LIMIT = 8;

/** What the saving cover shows: the departments placed, by name, and how many there are. */
export type SavingShelf = { names: string[]; count: number };

/**
 * The departments the categories step is placing, for the cover shown while it saves.
 *
 * @param sold The store's departments, in the setup's order.
 * @returns The first names and the count.
 */
export function savingShelf(sold: readonly SoldDepartment[]): SavingShelf {
    return { names: sold.slice(0, SHELF_LIMIT).map(department => department.name), count: sold.length };
}
