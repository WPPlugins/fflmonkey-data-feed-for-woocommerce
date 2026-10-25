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

import { Provider as ReduxProvider } from 'react-redux';
import { Toaster } from 'sonner';

import type { PortalHost } from '../../core/src/index';
import { PortalRoutes } from './app/portal-routes';
import { Router } from './app/router';
import { TabSyncBridge } from './app/tab-sync-bridge';
import { UnauthorizedBridge } from './app/unauthorized-bridge';
import { SessionStateProvider } from './auth/SessionState';
import { HostProvider } from './host/context';
import { configurePortalTransport } from './lib/axios';
import { store } from './redux/store';
import { ConfirmProvider } from './shared/confirm-dialog';

export { IndexScreen } from './app/index-screen';
export { landingFor } from './app/landing';
export { ProductFallback } from './app/product-fallback';

type PortalAppProps = {
    /** The platform the screens run in, and everything they ask of it. */
    host: PortalHost;
    /** `memory` in a platform's own admin, where the host keeps `ffl_tab` in step; `browser` in the hosted shell, which owns its `/portal/*` URL. */
    router?: 'memory' | 'browser';
    /** `tabs` for the screens' own tab bar; `none` for one screen under a host page's own tabs, picked by `navigation.initial()`. */
    chrome?: 'tabs' | 'none';
};

/** The merchant's screens for one licence, in whichever host runs them. The transport is configured before any child can fire a query. */
export function PortalApp({ host, router = 'memory', chrome = 'tabs' }: PortalAppProps) {
    configurePortalTransport(host);

    return (
        <HostProvider host={host}>
            <ReduxProvider store={store}>
                <SessionStateProvider>
                    <ConfirmProvider>
                        <UnauthorizedBridge />
                        <Toaster position="top-right" closeButton offset={{ top: 'calc(var(--wp-admin--admin-bar--height, 0px) + 16px)', right: '16px' }} />
                        <Router mode={router}>
                            <TabSyncBridge />
                            <PortalRoutes platform={host.platform} hasTabs={chrome !== 'none'} />
                        </Router>
                    </ConfirmProvider>
                </SessionStateProvider>
            </ReduxProvider>
        </HostProvider>
    );
}
