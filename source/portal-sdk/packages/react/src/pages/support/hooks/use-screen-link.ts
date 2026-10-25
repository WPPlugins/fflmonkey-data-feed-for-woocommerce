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
import { useNavigate } from 'react-router-dom';

import { useHost } from '../../../host/context';
import { routeIdForPath } from '../../../lib/tab-sync';

/**
 * The platform's URL for a screen path, and a click handler that routes a plain click.
 *
 * @param to The screen path.
 * @returns The link's `href` and its `onClick`.
 */
export function useScreenLink(to: string) {
    const navigate = useNavigate();
    const { navigation } = useHost();

    return {
        href: navigation.href(routeIdForPath(to)) ?? to,
        onClick: (event: MouseEvent) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            navigate(to);
        },
    };
}
