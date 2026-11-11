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

/** The licence setting behind the built-in "Not drop-shippable" exclusion. */
export const DROP_SHIP_ONLY = 'drop_ship_only';

/**
 * Whether the store sells only what a distributor will drop-ship.
 *
 * @param settings The licence's settings, as the backend lists them.
 * @returns True or false, or null when the backend does not know the setting.
 */
export function sellsOnlyDropShip(settings: LicenseSettingRow[] | undefined): boolean | null {
    const row = settings?.find(setting => setting.key === DROP_SHIP_ONLY);

    if (row === undefined) return null;

    return row.value === true;
}
