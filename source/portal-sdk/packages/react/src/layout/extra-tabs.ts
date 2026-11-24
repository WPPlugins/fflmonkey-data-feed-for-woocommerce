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

import type { PortalExtraTab, PortalHost } from '../../../core/src/index';
import { pathForRouteId, routeBelongsToProduct, routeIdForPath } from '../lib/tab-sync';
import type { TabDefinition } from './tab-definitions';

/**
 * The host's extra tabs this licence can show: each naming a route of its product that no tab of the screens' own has.
 *
 * @param extraTabs The host's extra tabs, or undefined for none.
 * @param product The licence's product, or null for none.
 * @param ownTabs The screens' own tabs for the licence.
 * @returns The tabs, in the host's order.
 */
export function extraTabsFor(extraTabs: readonly PortalExtraTab[] | undefined, product: string | null, ownTabs: readonly TabDefinition[]): PortalExtraTab[] {
    const ownRoutes = new Set(ownTabs.map(tab => routeIdForPath(tab.to)));

    return (extraTabs ?? []).filter(
        tab => pathForRouteId(tab.id) !== null && routeBelongsToProduct(tab.id, product ?? undefined) && !ownRoutes.has(tab.id),
    );
}

/**
 * The extra tab a route opens.
 *
 * @param extraTabs The licence's extra tabs.
 * @param route A route id.
 * @returns The tab, or null when the route is a screen of the screens' own.
 */
export function extraTabFor(extraTabs: readonly PortalExtraTab[], route: string): PortalExtraTab | null {
    return extraTabs.find(tab => tab.id === route) ?? null;
}

/**
 * The screens' own tabs with the extra ones put in: each after the tab it names, else last, in the host's order.
 *
 * @param ownTabs The screens' own tabs.
 * @param extraTabs The licence's extra tabs.
 * @returns The tab bar's tabs.
 */
export function withExtraTabs(ownTabs: readonly TabDefinition[], extraTabs: readonly PortalExtraTab[]): TabDefinition[] {
    const tabs = [...ownTabs];

    for (const extra of extraTabs) {
        const tab: TabDefinition = { to: pathForRouteId(extra.id) as string, label: extra.label };
        const after = extra.after === undefined ? -1 : tabs.findIndex(candidate => routeIdForPath(candidate.to) === extra.after);

        tabs.splice(after === -1 ? tabs.length : after + 1, 0, tab);
    }

    return tabs;
}

/**
 * The host an extra tab's element runs against: the screens' own, opened on the tab's route, its links the host's, its
 * moves and the host's Back left to the screens around it, and another screen opened by them.
 *
 * @param host The host the screens run against.
 * @param route The tab's route id.
 * @param open Opens another screen of the screens around the element, by route id and query.
 * @returns The element's host.
 */
export function elementHost(host: PortalHost, route: string, open: (route: string, query?: string) => void): PortalHost {
    return {
        ...host,
        extraTabs: undefined,
        navigation: {
            initial: () => route,
            initialQuery: () => '',
            moved: () => undefined,
            listen: () => () => undefined,
            href: (target, query) => host.navigation.href(target, query),
            open,
        },
    };
}
