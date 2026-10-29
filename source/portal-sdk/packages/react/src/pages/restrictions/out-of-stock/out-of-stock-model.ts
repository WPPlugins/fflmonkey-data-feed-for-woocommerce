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

import type { LicenseSettingRow } from '../../settings/api';

/** The licence setting that keeps the products nobody has in stock, at stock 0. */
export const KEEP_OUT_OF_STOCK = 'keep_out_of_stock';

/**
 * Whether the store keeps the products nobody has in stock, as its settings say.
 *
 * @param settings The licence's settings, or undefined while they load.
 * @returns True or false, or null when the backend does not know the setting, so the built-in exclusion is not drawn.
 */
export function keepsOutOfStock(settings: LicenseSettingRow[] | undefined): boolean | null {
    const row = settings?.find(setting => setting.key === KEEP_OUT_OF_STOCK);

    if (row === undefined) return null;

    return row.value === true;
}
