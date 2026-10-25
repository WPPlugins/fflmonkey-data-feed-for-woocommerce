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

import { ConnectionDetailsView } from './connection-details-view';
import type { FastBoundConnection } from './fastbound';
import { listingLines, statusOfConnection, summaryLines } from './fastbound-model';
import { CLOCK_TICK_MS } from './use-fast-bound';
import { useTick } from './use-tick';

type ConnectionDetailsProps = {
    connection: FastBoundConnection;
    isTurningOn: boolean;
    onTurnOn: () => Promise<void>;
};

/**
 * Status, live updates, account, what is listed, when it last synced and what that sync found, kept current against the clock.
 *
 * @param props The connection, and Turn on with whether it is out.
 * @returns The details list.
 */
export function ConnectionDetails({ connection, isTurningOn, onTurnOn }: ConnectionDetailsProps) {
    useTick(CLOCK_TICK_MS);

    return (
        <ConnectionDetailsView
            connection={connection}
            status={statusOfConnection(connection)}
            listing={listingLines(connection)}
            lines={connection.summary ? summaryLines(connection.summary) : []}
            now={Date.now()}
            isTurningOn={isTurningOn}
            onTurnOn={onTurnOn}
        />
    );
}
