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

import { useId, useState } from 'react';
import { toast } from 'sonner';

import { isListingChanged, listingOf, listingSaveBody, type ListingValues } from './connection-model';
import { useSaveFastBoundMutation, type FastBoundCheck, type FastBoundConnection } from './fastbound';
import { failureMessage } from './fastbound-errors';
import { offeredLocations, startingChoices, untickedProblem, withTicked } from './fastbound-model';
import type { AccountListsState } from './use-account-lists';
import { t } from '../../i18n/index';

type UseListingSectionOptions = {
    connection: FastBoundConnection;
    lists: AccountListsState;
    /** Starts Sync now's minute: a save queues a sync. */
    startCooldown: () => void;
};

/** The switches the merchant has moved, and what was stored when they moved them. */
type Moved = { stored: string; values: ListingValues };

/**
 * What is listed, on the connected page: the switches, starting from what is stored and back there once it changes;
 * whether they differ from it; Save, which refuses a list switched all off; and why a save was refused.
 *
 * @param options The connection, the account's lists, and the cooldown a save starts.
 * @returns The ids, the lists' state, the switches and their handlers, whether Save is offered, and Save.
 */
export function useListingSection({ connection, lists, startCooldown }: UseListingSectionOptions) {
    const titleId = useId();
    const usedSwitchId = useId();
    const usedHintId = useId();
    const found = lists.status === 'ready' ? lists.found : null;
    const stored = found === null ? null : listingOf(startingChoices(found, connection));
    const storedKey = JSON.stringify(stored);
    const [moved, setMoved] = useState<Moved | null>(null);
    const [problem, setProblem] = useState<string | null>(null);
    const [save, saveState] = useSaveFastBoundMutation();
    const values = moved !== null && moved.stored === storedKey ? moved.values : stored;

    const change = (next: ListingValues) => {
        setProblem(null);
        setMoved({ stored: storedKey, values: next });
    };

    const saveListing = async () => {
        if (found === null || values === null || saveState.isLoading) return;

        const unticked = untickedProblem(found, { ...values, user: '' });
        setProblem(unticked);

        if (unticked !== null) return;

        try {
            await save(listingSaveBody(connection, found, values)).unwrap();
            startCooldown();
            toast.success(t('FastBound settings saved.'));
        } catch (refusal) {
            setProblem(failureMessage(refusal, t('The changes could not be saved. Try again.')));
        }
    };

    return {
        titleId,
        usedSwitchId,
        usedHintId,
        found,
        values,
        isChanged: stored !== null && values !== null && (isStoredAsSuggested(connection, found) || isListingChanged(stored, values)),
        problem,
        isSaving: saveState.isLoading,
        toggleAcquireType: (value: string, isOn: boolean) => {
            if (found === null || values === null) return;

            change({ ...values, acquireTypes: withTicked(found.acquire_types, values.acquireTypes, value, isOn) });
        },
        toggleLocation: (value: string, isOn: boolean) => {
            if (found === null || values === null) return;

            change({ ...values, locations: withTicked(offeredLocations(found), values.locations, value, isOn) });
        },
        setIncludeUsed: (isOn: boolean) => {
            if (values === null) return;

            change({ ...values, includeUsed: isOn });
        },
        save: saveListing,
    };
}

/**
 * Whether the switches show the backend's suggestion rather than what is stored: a connection from before the choice
 * lists every acquire type, and its switches start from the suggestion, which only a save makes true.
 *
 * @param connection The connection.
 * @param found The account's lists, or null.
 * @returns True while the stored acquire types are all of them and the account offers some.
 */
function isStoredAsSuggested(connection: FastBoundConnection, found: FastBoundCheck | null): boolean {
    return found !== null && found.acquire_types.length > 0 && !connection.acquire_types;
}
