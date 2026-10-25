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

/**
 * Where the store's API keys are made: the FFL Monkey account, at its create page with this licence chosen.
 *
 * API keys are managed in the account only, for every store the user runs. The account is on the backend's origin,
 * which is what the host gives the screens as their API base. Without a licence id the address is the account's list
 * of keys instead.
 *
 * @param apiBase The backend's origin, as the host gives it.
 * @param licenceId The licence the screens are open for.
 * @returns `<origin>/dashboard/api-keys/new?licence=<id>`, or `<origin>/dashboard/api-keys` without an id.
 */
export function accountApiKeysUrl(apiBase: string, licenceId: string | null | undefined): string {
    const keys = `${apiBase.replace(/\/+$/, '')}/dashboard/api-keys`;

    return licenceId ? `${keys}/new?licence=${encodeURIComponent(licenceId)}` : keys;
}
