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

import { useHost } from '../../host/context';
import { useGetLicenseQuery } from '../license/api';
import { useOwnWebsite } from '../license/use-own-website';
import { useAccountSignInLink, type AccountSignInLink } from '../settings/use-account-sign-in-link';
import { accountApiKeysUrl } from './account-api-keys';

/**
 * The account's API keys page for the licence these screens are open for, opened signed in; the shell has loaded the
 * licence, so a cache read.
 *
 * @returns The page's plain address and the click that opens it signed in.
 */
export function useAccountApiKeysLink(): AccountSignInLink {
    const { apiBase } = useHost();
    const license = useGetLicenseQuery();
    const isOwnWebsite = useOwnWebsite();
    const href = accountApiKeysUrl(apiBase, license.currentData?.license.id);

    return useAccountSignInLink(apiBase, isOwnWebsite, { destination: 'api_keys', href });
}
