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

import { createContext, useContext, useState, type ReactNode } from 'react';
import { createBrowserRouter, createMemoryRouter, RouterProvider, useRouteError, type RouteObject } from 'react-router-dom';

type RouterProps = {
    /** `browser` for the hosted shell, which owns its `/portal/*` URL; `memory` in a platform's own admin. Read once, when the router is made. */
    mode: 'memory' | 'browser';
    children: ReactNode;
};

/** The children handed to `Router`, passed down past the router so a re-render reaches them though the router is made once. */
const ChildrenContext = createContext<ReactNode>(null);

/** The one route's element: whatever `Router` was given, with its own `<Routes>` inside, as under the old component routers. */
function RouterChildren() {
    return <>{useContext(ChildrenContext)}</>;
}

/** Hands a render error on up, as the component routers did, instead of showing React Router's own error page to a merchant. */
function RethrowRenderError(): never {
    throw useRouteError();
}

/**
 * One route that matches every path. A data router, so `useBlocker` works; the screens' route table stays in their own `<Routes>`.
 *
 * @returns The route list.
 */
function everyPath(): RouteObject[] {
    return [{ path: '*', element: <RouterChildren />, errorElement: <RethrowRenderError /> }];
}

/**
 * The router for the host: the browser's history under `/portal`, or one in memory starting at `/`, as `BrowserRouter` and `MemoryRouter` did.
 *
 * @param mode Which history.
 * @returns The router.
 */
function routerFor(mode: RouterProps['mode']) {
    return mode === 'browser' ? createBrowserRouter(everyPath(), { basename: '/portal' }) : createMemoryRouter(everyPath());
}

/** The router for the host: the browser's history under `/portal`, or one in memory. Made once per mount. */
export function Router({ mode, children }: RouterProps) {
    const [router] = useState(() => routerFor(mode));

    return (
        <ChildrenContext.Provider value={children}>
            <RouterProvider router={router} />
        </ChildrenContext.Provider>
    );
}
