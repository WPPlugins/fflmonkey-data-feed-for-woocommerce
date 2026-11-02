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

import { useHost } from '../host/context';
import { useOwnWebsite } from '../pages/license/use-own-website';

/**
 * Which recovery the expired screen offers: a merchant's page reloads to sign in again, the hosted shell restarts from `/portal`.
 *
 * @returns Whether the host signs in with a token, whether its page is a store's own website's in the FFL Monkey account, whether the store runs WordPress, and `restart` for the hosted shell.
 */
export function useSessionExpired() {
    const { auth, platform } = useHost();
    const isOwnWebsite = useOwnWebsite();

    const restart = () => {
        window.location.href = '/portal';
    };

    return { isMerchant: auth !== undefined, isOwnWebsite, isWordPress: platform === 'woocommerce', restart };
}
