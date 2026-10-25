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

import { useScreenLink } from '../hooks/use-screen-link';

type ScreenLinkProps = { to: string; className: string; isCurrent?: boolean; label?: string; children: ReactNode };

/**
 * A link routed on a plain click and a real platform URL on any other.
 *
 * @param props.to The screen path.
 * @param props.className The link's classes.
 * @param props.isCurrent Whether it points at the open screen.
 * @param props.label The accessible name, for a link whose content is an icon.
 * @param props.children What the link shows.
 * @returns The link.
 */
export function ScreenLink({ to, className, isCurrent, label, children }: ScreenLinkProps) {
    const link = useScreenLink(to);

    return (
        <a href={link.href} className={className} aria-current={isCurrent ? 'true' : undefined} aria-label={label} onClick={link.onClick}>
            {children}
        </a>
    );
}
