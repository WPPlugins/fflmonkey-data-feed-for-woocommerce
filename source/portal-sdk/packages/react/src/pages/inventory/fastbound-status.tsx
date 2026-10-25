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

import { FastBoundStatusView } from './fastbound-status-view';
import { CLOCK_TICK_MS, type FastBoundState } from './use-fast-bound';
import { useTick } from './use-tick';

type FastBoundStatusProps = {
    fastBound: FastBoundState;
    onManage: () => void;
    onUpdateCredentials: () => void;
};

/**
 * The line above the grid while connected: when it last synced, with Manage, or the notice a broken connection needs.
 *
 * @param props The connection as the page holds it, and what Manage and Update credentials do.
 * @returns The line, a notice, or nothing while not connected.
 */
export function FastBoundStatus({ fastBound, onManage, onUpdateCredentials }: FastBoundStatusProps) {
    useTick(CLOCK_TICK_MS);

    return (
        <FastBoundStatusView
            connection={fastBound.connection}
            syncEveryMinutes={fastBound.syncEveryMinutes}
            isError={fastBound.isError}
            now={Date.now()}
            onManage={onManage}
            onUpdateCredentials={onUpdateCredentials}
        />
    );
}
