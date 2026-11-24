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

/* `@fflmonkey/portal-sdk/core`: the `PortalHost` interface, the route vocabulary and the transport. No React, no DOM beyond `fetch`. */
export type {
    HealthSharing,
    HealthSharingState,
    NewStoreCategory,
    NoticeKind,
    OrderPlace,
    Platform,
    PortalExtraTab,
    PortalHost,
    PortalToken,
    SalesDepartment,
    SalesReport,
    SalesState,
    SalesTop,
    StoreAction,
    StoreActionResult,
    StoreCatalogue,
    StoreFacts,
    StoreReadiness,
    StoreSyncFacts,
    StoreTour,
    SupportFacts,
} from './host';
export { HostUnavailableError } from './host';
export { PortalApiError } from './errors';
export { createPortalClient, serialise } from './transport';
export type { PortalClient, PortalResponse, Query, RequestOptions } from './transport';
export { HOME_ROUTE, isRouteShape, pathForRouteId, routeBelongsToProduct, routeIdForPath } from './routes';
export { PORTAL_SDK_VERSION } from './version';
export { activateLanguage, bcp47, currentLanguage, dateLocale, languageOf, msg, t, tn, tx } from './i18n';
export type { Catalog, PhraseValues, Translation } from './i18n';
