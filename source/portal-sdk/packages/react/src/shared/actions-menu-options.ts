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

import type { MouseEvent, ReactNode } from 'react';

/** One entry of a More actions menu: a button that runs `onSelect`, or a link that opens `href` in a new tab. */
export type MenuItem = {
    key: string;
    label: ReactNode;
    onSelect?: () => void;
    href?: string;
    /** Runs before the browser follows `href`, which it may prevent. */
    onFollow?: (event: MouseEvent<HTMLAnchorElement>) => void;
    isDanger?: boolean;
    isDisabled?: boolean;
};
