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

import { createContext, useContext, type ReactNode } from 'react';

import type { PortalHost } from '../../../core/src/index';

const HostContext = createContext<PortalHost | null>(null);

/** A host that offers nothing beyond the API: no store, no sales, a navigation that remembers nothing. What a screen meets with no provider. */
export const NULL_HOST: PortalHost = {
    platform: 'woocommerce',
    apiBase: '',
    navigation: {
        initial: () => null,
        moved: () => {},
        listen: () => () => {},
        href: () => null,
    },
};

/** Gives every screen below it the host they run in. */
export function HostProvider({ host, children }: { host: PortalHost; children: ReactNode }) {
    return <HostContext.Provider value={host}>{children}</HostContext.Provider>;
}

/**
 * The host the screens run in.
 *
 * @returns The provided host, or `NULL_HOST` outside a provider.
 */
export function useHost(): PortalHost {
    return useContext(HostContext) ?? NULL_HOST;
}
