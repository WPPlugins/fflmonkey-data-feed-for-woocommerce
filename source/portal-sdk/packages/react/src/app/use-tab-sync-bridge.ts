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
import { landingFor } from './landing';

/**
 * What TabSync needs from the licence: its product and its landing.
 *
 * @returns The product (undefined until the licence arrives, an empty string for a licence with none) and the landing for it.
 */
export function useTabSyncBridge(): { product: string | undefined; landing: string | null } {
    const { currentData } = useGetLicenseQuery();
    const product = currentData ? (currentData.license.product ?? '') : undefined;

    return { product, landing: landingFor(product) };
}
