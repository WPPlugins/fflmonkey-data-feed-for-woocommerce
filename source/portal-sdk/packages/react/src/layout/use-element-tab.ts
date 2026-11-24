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

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { PortalExtraTab, PortalHost } from '../../../core/src/index';
import { useHost } from '../host/context';
import { pathForRouteId, withQuery } from '../lib/tab-sync';
import { elementHost } from './extra-tabs';

/** An extra tab's element, as far as the screens set it up. */
type TabElement = HTMLElement & { portalHost: PortalHost | null };

/**
 * An extra tab's element: whether its bundle has defined it yet, and, once it has, the host it runs against, handed to it
 * through `portalHost` after it is in the page; the element opens the screens' other screens through this router.
 *
 * @param tab The extra tab.
 * @returns The element's ref, and whether it is defined.
 */
export function useElementTab(tab: PortalExtraTab) {
    const host = useHost();
    const navigate = useNavigate();
    const latestNavigate = useRef(navigate);
    const elementRef = useRef<TabElement>(null);
    const [isDefined, setIsDefined] = useState(() => isElementDefined(tab.element));
    // The element keeps one host while it shows: a new one would draw it again from the start.
    const tabHost = useMemo(
        () =>
            elementHost(host, tab.id, (route, query) => {
                const path = pathForRouteId(route);

                if (path !== null) latestNavigate.current(withQuery(path, query));
            }),
        [host, tab.id],
    );

    useEffect(() => {
        latestNavigate.current = navigate;
    }, [navigate]);

    useEffect(() => {
        if (isDefined || typeof customElements === 'undefined') return;

        let isCurrent = true;
        void customElements.whenDefined(tab.element).then(() => {
            if (isCurrent) setIsDefined(true);
        });

        return () => {
            isCurrent = false;
        };
    }, [isDefined, tab.element]);

    useEffect(() => {
        if (isDefined && elementRef.current) elementRef.current.portalHost = tabHost;
    }, [isDefined, tabHost]);

    return { elementRef, isDefined };
}

/**
 * Whether a custom element's bundle has defined it.
 *
 * @param tag The element's tag.
 * @returns True once it is defined.
 */
function isElementDefined(tag: string): boolean {
    return typeof customElements !== 'undefined' && customElements.get(tag) !== undefined;
}
