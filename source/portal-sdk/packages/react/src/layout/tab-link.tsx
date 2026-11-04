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

import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

import { useTabLink } from './use-tab-link';

type TabLinkProps = {
    to: string;
    /** Match the path exactly (the index). */
    end?: boolean;
    /** What the tour calls this tab. */
    tourKey?: string;
    children: ReactNode;
};

/** One nav tab: the host's own URL as its href, routed on a plain click; a `NavLink` when the host has no URL to give. */
export function TabLink({ to, end, tourKey, children }: TabLinkProps) {
    const link = useTabLink(to, end === true);

    if (link.href === null) {
        return (
            <NavLink
                to={to}
                end={end}
                data-ffl-tour={tourKey}
                className={({ isActive }) => (isActive ? 'nav-tab nav-tab-active' : 'nav-tab')}
            >
                {children}
            </NavLink>
        );
    }

    return (
        <a
            href={link.href}
            data-ffl-tour={tourKey}
            className={link.isActive ? 'nav-tab nav-tab-active' : 'nav-tab'}
            aria-current={link.isActive ? 'page' : undefined}
            onClick={link.onClick}
        >
            {children}
        </a>
    );
}
