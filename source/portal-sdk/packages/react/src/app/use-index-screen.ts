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
import { PENDING, useResolvedProduct } from './use-resolved-product';

/** What the index draws. */
export type IndexView = 'nothing' | 'onboarding' | 'home';

/**
 * What the index draws: nothing while the licence is pending or for a product whose landing is another screen (TabSync moves it there), else the guided setup or Home.
 *
 * @returns The view.
 */
export function useIndexScreen(): IndexView {
    const product = useResolvedProduct();
    const { currentData } = useGetLicenseQuery();

    if (product === PENDING || landingFor(product) !== null) {
        return 'nothing';
    }

    return currentData?.license.onboarding_pending ? 'onboarding' : 'home';
}
