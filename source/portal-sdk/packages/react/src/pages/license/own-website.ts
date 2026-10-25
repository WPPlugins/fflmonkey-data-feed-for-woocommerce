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

import type { PortalHost } from '../../../../core/src/index';
import type { PortalLicense } from './api';

/**
 * Whether the screens are open for a store's own website: platform `custom`, a store that reaches FFL Monkey through
 * the API with no plugin, whose screens the FFL Monkey account hosts.
 *
 * Either side says so. The licence does wherever it is shown, the operators' hosted shell included; the account's
 * host does before the licence has loaded, which is all an expired session has to go on.
 *
 * @param hostPlatform The host's platform.
 * @param licensePlatform The licence's platform, or undefined until it has loaded.
 * @returns Whether either is `custom`.
 */
export function isOwnWebsite(hostPlatform: PortalHost['platform'], licensePlatform: PortalLicense['platform'] | undefined): boolean {
    return hostPlatform === 'custom' || licensePlatform === 'custom';
}
