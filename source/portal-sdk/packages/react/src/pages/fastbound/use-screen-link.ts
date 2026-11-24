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

import type { MouseEvent } from 'react';

import { useHost } from '../../host/context';
import { isBrowserClick } from '../../layout/use-tab-link';

/**
 * A link from the tab to another screen: opened by the screens around the tab without loading the page where they
 * offer it (`navigation.open`), else followed as the host's own address; nothing where the host has neither.
 *
 * @param route The screen's route id.
 * @param query The screen's query, without its `?`, or none.
 * @returns The address, the click handler, and whether the link shows.
 */
export function useScreenLink(route: string, query?: string) {
    const { navigation } = useHost();
    const href = navigation.href(route, query);

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!navigation.open || isBrowserClick(event)) return;

        event.preventDefault();
        navigation.open(route, query);
    };

    return { href: href ?? '#', onClick, isShown: href !== null || navigation.open !== undefined };
}

/** A link from the tab to another screen. */
export type ScreenLink = ReturnType<typeof useScreenLink>;
