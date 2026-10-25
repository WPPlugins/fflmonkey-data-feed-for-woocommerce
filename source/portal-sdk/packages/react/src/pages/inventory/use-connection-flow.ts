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

import { useState } from 'react';

import { useCheckFastBoundMutation, type FastBoundCheck, type FastBoundConnection, type SaveFastBoundBody } from './fastbound';
import { failureMessage } from './fastbound-errors';
import { checkFastBoundBody, saveFastBoundBody, type FastBoundChoices } from './fastbound-model';
import { t } from '../../i18n/index';

type UseConnectionFlowOptions = {
    editing: FastBoundConnection | undefined;
    onSave: (body: SaveFastBoundBody) => void | Promise<void>;
    onBack: () => void;
};

/**
 * Connecting or editing in two steps: the credentials, checked with FastBound and saved nowhere, then what to list. The
 * API key is held here from the moment it is typed, so Back keeps it, and in the check's request and the save's while
 * they are out. It goes with the steps: this and the check unmount when the dialog leaves them, and the dialog lets the
 * save's request go once it has answered (use-fast-bound-dialog.ts). The Redux store never holds it.
 *
 * @param options The connection being edited (none when connecting), the save, and what Back clears besides the check.
 * @returns The credentials and their setters, what the check found (step 2 shows while there is one), and the handlers.
 */
export function useConnectionFlow({ editing, onSave, onBack }: UseConnectionFlowOptions) {
    const [accountNumber, setAccountNumber] = useState(editing?.account_number ?? '');
    const [apiKey, setApiKey] = useState('');
    const [found, setFound] = useState<FastBoundCheck | null>(null);
    const [checkError, setCheckError] = useState<string | null>(null);
    const [check, checkState] = useCheckFastBoundMutation();

    const continueToChoices = async () => {
        setCheckError(null);

        try {
            setFound(await check(checkFastBoundBody(accountNumber, apiKey)).unwrap());
        } catch (refusal) {
            setCheckError(failureMessage(refusal, t('FastBound could not be checked. Try again.')));
        }
    };

    const saveChoices = (choices: FastBoundChoices) => onSave(saveFastBoundBody(accountNumber, apiKey, choices));

    // What the check found goes, so Continue checks again whatever step 1 then says.
    const back = () => {
        onBack();
        setFound(null);
    };

    return {
        accountNumber,
        setAccountNumber,
        apiKey,
        setApiKey,
        found,
        checkError,
        isChecking: checkState.isLoading,
        continueToChoices,
        saveChoices,
        back,
    };
}
