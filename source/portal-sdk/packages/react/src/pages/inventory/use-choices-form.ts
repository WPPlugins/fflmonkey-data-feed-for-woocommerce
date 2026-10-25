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

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import type { FastBoundCheck, FastBoundConnection } from './fastbound';
import {
    choicesBody,
    offeredLocations,
    startingChoices,
    untickedProblem,
    withTicked,
    type FastBoundChoices,
} from './fastbound-model';

type UseChoicesFormOptions = {
    found: FastBoundCheck;
    editing: FastBoundConnection | undefined;
    isSaving: boolean;
    onSubmit: (choices: FastBoundChoices) => void | Promise<void>;
};

/** The ids tying step 2's labels and hints to their fields. */
export type ChoicesFormIdentifiers = {
    user: string;
    userHint: string;
    acquireTypesLabel: string;
    acquireTypesHint: string;
    locationsLabel: string;
    locationsHint: string;
    usedHint: string;
};

/**
 * Step 2's fields, from what the check found: the FastBound user, the acquire types and locations ticked, and used
 * firearms; the guard that refuses a row with nothing ticked, and the submit.
 *
 * @param options What the check found, the connection being edited (none when connecting), whether the save is out, and the submit.
 * @returns The ids, the form's ref, what is offered, the fields and their handlers, the guard's sentence, and the submit.
 */
export function useChoicesForm({ found, editing, isSaving, onSubmit }: UseChoicesFormOptions) {
    const identifiers: ChoicesFormIdentifiers = {
        user: useId(),
        userHint: useId(),
        acquireTypesLabel: useId(),
        acquireTypesHint: useId(),
        locationsLabel: useId(),
        locationsHint: useId(),
        usedHint: useId(),
    };
    const formRef = useRef<HTMLFormElement>(null);
    const [starting] = useState(() => startingChoices(found, editing));
    const [user, setUser] = useState(starting.user);
    const [acquireTypes, setAcquireTypes] = useState(starting.acquireTypes);
    const [locations, setLocations] = useState(starting.locations);
    const [includeUsed, setIncludeUsed] = useState(starting.includeUsed);
    const [unticked, setUnticked] = useState<string | null>(null);
    const offeredAcquireTypes = found.acquire_types;
    const offered = offeredLocations(found);

    // The step opens on its first choice, where Continue's focus would otherwise be lost with step 1's fields.
    useEffect(() => {
        formRef.current?.querySelector<HTMLElement>('select, input')?.focus();
    }, []);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (isSaving) {
            return;
        }

        const values = { user, acquireTypes, locations, includeUsed };
        const problem = untickedProblem(found, values);
        setUnticked(problem);

        if (problem === null) {
            void onSubmit(choicesBody(found, values));
        }
    };

    return {
        identifiers,
        formRef,
        offeredAcquireTypes,
        offeredLocations: offered,
        user,
        setUser,
        acquireTypes,
        toggleAcquireType: (value: string, isTicked: boolean) =>
            setAcquireTypes(withTicked(offeredAcquireTypes, acquireTypes, value, isTicked)),
        locations,
        toggleLocation: (value: string, isTicked: boolean) => setLocations(withTicked(offered, locations, value, isTicked)),
        includeUsed,
        setIncludeUsed,
        unticked,
        submit,
    };
}
