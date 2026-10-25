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

import { useGetLicenseQuery } from '../pages/license/api';

/** Distinguishes "the licence has not arrived" from "it arrived with no product". */
export const PENDING = Symbol('license-pending');

/**
 * The licence's product, or `PENDING` while the bootstrap call is in flight.
 *
 * @returns The product, undefined for a licence with none, or `PENDING`.
 */
export function useResolvedProduct(): string | undefined | typeof PENDING {
    const { currentData, isLoading } = useGetLicenseQuery();

    if (isLoading || currentData === undefined) {
        return PENDING;
    }

    return currentData.license.product ?? undefined;
}
