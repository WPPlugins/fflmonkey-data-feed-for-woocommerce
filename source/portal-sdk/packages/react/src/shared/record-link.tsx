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

import { useRecordLink } from './use-record-link';

type RecordLinkProps = {
    /** The record page's path. */
    to: string;
    /** The record's id, as its row's `data-record-id` holds it. */
    recordId: string | number;
    className?: string;
    children: ReactNode;
};

/**
 * A real link from a list's row to its record's page, so modifier clicks open a new tab.
 *
 * @param props The record's path and id, the link's class, and its content.
 * @returns The link's markup.
 */
export function RecordLink({ to, recordId, className, children }: RecordLinkProps) {
    const link = useRecordLink(to, recordId);

    return (
        <a href={link.href} onClick={link.onClick} className={className}>
            {children}
        </a>
    );
}
