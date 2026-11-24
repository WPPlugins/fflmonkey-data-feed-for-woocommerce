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

import { ConnectionFlow } from './connection-flow';
import { EditConnection } from './edit-connection';
import { FastBoundConnectionView } from './fastbound-connection-view';
import { KeptConnectionView, KeptLineView } from './kept-connection-view';
import { isOffered } from '../settings/fastbound-plan-model';
import type { FastBoundBillingReady } from '../settings/use-fastbound-billing';
import type { FastBoundState } from './use-fast-bound';
import { useConnectionSection } from './use-connection-section';

type ConnectionSectionProps = {
    fastBound: FastBoundState;
    subscription: FastBoundBillingReady;
};

/**
 * Connecting and managing FastBound: the connect steps, the connection, or Edit in its place. Without the add-on, a
 * connection already made is kept with Disconnect: a line under the plan card, or its row while a payment stops it.
 *
 * @param props The connection as the page holds it, and the add-on's subscription.
 * @returns The section, or nothing until the connection has been read or while there is nothing to show.
 */
export function ConnectionSection({ fastBound, subscription }: ConnectionSectionProps) {
    const isEntitled = subscription.subscription.entitled;
    const section = useConnectionSection({ fastBound, isEntitled });
    const { data, connection, syncEveryMinutes, isCooling } = fastBound;

    if (!data) return null;

    if (!isEntitled) {
        if (connection === null) return null;

        return isOffered(subscription.kind) ? (
            <KeptLineView isDisconnecting={section.isDisconnecting} onDisconnect={section.disconnect} />
        ) : (
            <KeptConnectionView connection={connection} syncEveryMinutes={syncEveryMinutes} isDisconnecting={section.isDisconnecting} onDisconnect={section.disconnect} />
        );
    }

    if (connection === null) {
        return (
            <ConnectionFlow
                docsUrl={data.docs_url}
                syncEveryMinutes={syncEveryMinutes}
                saveError={section.formError}
                isSaving={section.isSaving}
                onSave={section.save}
                onClearSaveError={section.clearFormError}
            />
        );
    }

    if (section.showing === 'edit') {
        return (
            <EditConnection
                connection={connection}
                users={section.lists.status === 'ready' ? section.lists.found.users : null}
                docsUrl={data.docs_url}
                syncEveryMinutes={syncEveryMinutes}
                saveError={section.formError}
                isSaving={section.isSaving}
                onSave={section.save}
                onCancel={section.backToView}
            />
        );
    }

    return (
        <FastBoundConnectionView
            connection={connection}
            kind={subscription.kind}
            lists={section.lists}
            now={section.now}
            syncEveryMinutes={syncEveryMinutes}
            inventoryLink={section.inventoryLink}
            syncNote={section.syncNote}
            isSyncing={section.isSyncing}
            isTurningOn={section.isTurningOn}
            isDisconnecting={section.isDisconnecting}
            isCooling={isCooling}
            editButtonRef={section.editButtonRef}
            startCooldown={fastBound.startCooldown}
            onSync={section.syncNow}
            onEdit={section.edit}
            onTurnOn={section.turnOnLiveUpdates}
            onDisconnect={section.disconnect}
        />
    );
}
