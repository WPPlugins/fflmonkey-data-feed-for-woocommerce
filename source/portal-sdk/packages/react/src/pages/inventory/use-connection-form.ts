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

import { useId, useState, type FormEvent } from 'react';

import type { FastBoundConnection } from './fastbound';

type UseConnectionFormOptions = {
    editing: FastBoundConnection | undefined;
    accountNumber: string;
    apiKey: string;
    isChecking: boolean;
    onContinue: () => void | Promise<void>;
};

/** The ids tying the form's labels and hints to their fields. */
export type ConnectionFormIdentifiers = { account: string; key: string; keyHint: string };

/**
 * Step 1's guard that says what is missing, and its submit; the fields themselves are the flow's, so Back keeps them.
 *
 * @param options The connection being edited (none when connecting), the fields, whether the check is out, and Continue.
 * @returns The ids, whether something is missing, and the submit handler.
 */
export function useConnectionForm({ editing, accountNumber, apiKey, isChecking, onContinue }: UseConnectionFormOptions) {
    const identifiers: ConnectionFormIdentifiers = {
        account: useId(),
        key: useId(),
        keyHint: useId(),
    };
    const [isMissing, setIsMissing] = useState(false);

    const isReady = accountNumber.trim() !== '' && (editing !== undefined || apiKey.trim() !== '');

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (isChecking) {
            return;
        }

        if (!isReady) {
            setIsMissing(true);

            return;
        }

        setIsMissing(false);
        void onContinue();
    };

    return { identifiers, isMissing, submit };
}
