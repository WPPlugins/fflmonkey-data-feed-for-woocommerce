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

import type { SaveFastBoundBody } from './fastbound';
import { FastBoundChoicesView } from './fastbound-choices-view';
import { FastBoundFormView } from './fastbound-form-view';
import { useConnectionFlow } from './use-connection-flow';

type ConnectionFlowProps = {
    docsUrl: string;
    syncEveryMinutes: number;
    saveError: string | null;
    isSaving: boolean;
    onSave: (body: SaveFastBoundBody) => void | Promise<void>;
    onClearSaveError: () => void;
};

/**
 * Connecting: step 1's credentials, then step 2's choices once the check answers.
 *
 * @param props The docs link, how often the backend reads FastBound, the save's state and the handlers.
 * @returns The step the flow is on.
 */
export function ConnectionFlow({ docsUrl, syncEveryMinutes, saveError, isSaving, onSave, onClearSaveError }: ConnectionFlowProps) {
    const flow = useConnectionFlow({ onSave, onBack: onClearSaveError });

    if (!flow.found) {
        return (
            <FastBoundFormView
                docsUrl={docsUrl}
                syncEveryMinutes={syncEveryMinutes}
                formError={flow.checkError}
                isChecking={flow.isChecking}
                accountNumber={flow.accountNumber}
                apiKey={flow.apiKey}
                onAccountNumberChange={flow.setAccountNumber}
                onApiKeyChange={flow.setApiKey}
                onContinue={flow.continueToChoices}
            />
        );
    }

    return (
        <FastBoundChoicesView
            found={flow.found}
            syncEveryMinutes={syncEveryMinutes}
            formError={saveError}
            isSaving={isSaving}
            onSubmit={flow.saveChoices}
            onBack={flow.back}
        />
    );
}
