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

import type { DistributorAccountRow } from './api';
import { connectionStatusOf } from './distributors-model';

/** The pill's props. */
type ConnectionStatusPillProps = { isSelected: boolean; account: DistributorAccountRow | null };

/**
 * A row's connection status: a coloured dot and words.
 *
 * @param props            The pill's props.
 * @param props.isSelected Whether the licence has the distributor selected.
 * @param props.account    The stored account, or null.
 * @returns The status.
 */
export function ConnectionStatusPill({ isSelected, account }: ConnectionStatusPillProps) {
    const status = connectionStatusOf(isSelected, account);

    return (
        <span className={`dist-status dist-status-${status.tone}`}>
            <span className="dist-dot" aria-hidden="true" />
            {status.text}
        </span>
    );
}
