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

import type { Ref } from 'react';

import { ConnectionDetailsView } from './connection-details-view';
import { ConnectionHeadingView } from './connection-heading-view';
import { chosenUserLabel, isReadStripShown, readLine, readVerdict } from './connection-model';
import { ConnectionNotices } from './connection-notices-view';
import type { FastBoundConnection } from './fastbound';
import { skippedLines } from './fastbound-model';
import { ListingSection } from './listing-section';
import { ReadStripView } from './read-strip-view';
import type { SubscriptionKind } from '../settings/fastbound-billing-model';
import type { AccountListsState } from './use-account-lists';
import type { ScreenLink } from './use-screen-link';
import { t } from '../../i18n/index';

type FastBoundConnectionViewProps = {
    connection: FastBoundConnection;
    kind: SubscriptionKind;
    lists: AccountListsState;
    now: number;
    syncEveryMinutes: number;
    inventoryLink: ScreenLink;
    syncNote: string | null;
    isSyncing: boolean;
    isTurningOn: boolean;
    isDisconnecting: boolean;
    isCooling: boolean;
    editButtonRef: Ref<HTMLButtonElement>;
    startCooldown: () => void;
    onSync: () => Promise<void>;
    onEdit: () => void;
    onTurnOn: () => Promise<void>;
    onDisconnect: () => Promise<void>;
};

/**
 * The connection face: Connection with Sync now, what FastBound does, what needs the merchant or Home's green strip,
 * the settings rows, and what is listed.
 *
 * @param props The connection, the subscription's state, the account's lists, the clock, what is in flight and the handlers.
 * @returns The face.
 */
export function FastBoundConnectionView({
    connection,
    kind,
    lists,
    now,
    syncEveryMinutes,
    inventoryLink,
    syncNote,
    isSyncing,
    isTurningOn,
    isDisconnecting,
    isCooling,
    editButtonRef,
    startCooldown,
    onSync,
    onEdit,
    onTurnOn,
    onDisconnect,
}: FastBoundConnectionViewProps) {
    const isRefused = connection.status === 'auth_failed';

    return (
        <>
            <ConnectionHeadingView
                title={t('Connection')}
                syncEveryMinutes={syncEveryMinutes}
                action={
                    <button type="button" className="button" onClick={() => void onSync()} disabled={isSyncing || isCooling || isRefused}>
                        {isSyncing ? t('Starting sync…') : t('Sync now')}
                    </button>
                }
            />

            <div role="status">
                {syncNote && (
                    <div className="notice notice-info">
                        <p>{syncNote}</p>
                    </div>
                )}
                {isCooling && !isRefused && !syncNote && <p className="description">{t('A sync just started. Sync now is back in a minute.')}</p>}
            </div>

            <ConnectionNotices connection={connection} syncEveryMinutes={syncEveryMinutes} />

            {isReadStripShown(connection) && (
                <ReadStripView
                    verdict={readVerdict(kind, connection)}
                    line={readLine(connection, now)}
                    inventoryLink={inventoryLink}
                    notes={connection.summary ? skippedLines(connection.summary) : []}
                />
            )}

            <ConnectionDetailsView
                connection={connection}
                userLabel={chosenUserLabel(connection, lists.status === 'ready' ? lists.found.users : null)}
                now={now}
                isTurningOn={isTurningOn}
                isDisconnecting={isDisconnecting}
                editButtonRef={editButtonRef}
                onEdit={onEdit}
                onTurnOn={onTurnOn}
                onDisconnect={onDisconnect}
            />

            <ListingSection connection={connection} lists={lists} startCooldown={startCooldown} />
        </>
    );
}
