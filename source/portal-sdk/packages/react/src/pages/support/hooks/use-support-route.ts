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

import { useLocation, useParams } from 'react-router-dom';

import { NEW_TICKET } from '../lib/draft';

/**
 * Where the Support screen is: its own path, and whether a ticket or the new-ticket form is open.
 *
 * @returns The screen's base path, whether the form is open, the open ticket's code, and whether either pane is open.
 */
export function useSupportRoute() {
    const { code } = useParams<{ code?: string }>();
    const location = useLocation();

    const base = location.pathname.startsWith('/ffl-checkout/') ? '/ffl-checkout/support' : '/data-feed/support';
    const isCreating = code === NEW_TICKET;
    const currentCode = code !== undefined && !isCreating ? code.toLowerCase() : null;

    return { base, isCreating, currentCode, isOpen: isCreating || currentCode !== null };
}
