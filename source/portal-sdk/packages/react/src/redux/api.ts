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

import { createApi } from '@reduxjs/toolkit/query/react';

import { axiosBaseQuery } from './axios-base-query';

/** The cache tags, one per configuration domain; `License` is the bootstrap query the shell reads. */
const TAG_TYPES = [
    'License',
    'PricingRule',
    'Restriction',
    'Setting',
    'Distributor',
    'DistributorAccount',
    'Inventory',
    'FastBound',
    'Logs',
    'WidgetKey',
    'FflContribution',
    'FflTransfer',
    'ProductFeed',
    'Home',
    'CategoryMapping',
    'Billing',
    'Support',
] as const;

export type PortalTagType = (typeof TAG_TYPES)[number];

/** The one RTK Query API slice; each screen's `api.ts` injects its endpoints into it. */
export const api = createApi({
    reducerPath: 'portalApi',
    baseQuery: axiosBaseQuery,
    tagTypes: [...TAG_TYPES],
    endpoints: () => ({}),
});
