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

import { useOutletContext } from 'react-router-dom';

import type { PortalLicense, PortalViewer } from '../pages/license/api';

/** What the shell hands the open screen. */
export type ShellContext = {
    license: PortalLicense;
    viewer: PortalViewer;
    /** Whether the shell draws the sync warning above the open screen when one applies. */
    isSyncWarningShown: boolean;
};

/**
 * Whether the shell draws the sync warning above the open screen.
 *
 * @returns True under a shell that draws it; false under one that does not, or outside a shell.
 */
export function useIsSyncWarningShown(): boolean {
    return useOutletContext<ShellContext | null>()?.isSyncWarningShown === true;
}
