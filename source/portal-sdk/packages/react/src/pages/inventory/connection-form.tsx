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

import { ConnectionFormView } from './connection-form-view';
import type { FastBoundConnection } from './fastbound';
import { useConnectionForm } from './use-connection-form';

type ConnectionFormProps = {
    id: string;
    editing?: FastBoundConnection;
    isChecking: boolean;
    error: string | null;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onContinue: () => void | Promise<void>;
};

/**
 * Step 1, connecting or with `editing` changing the connection: the account number and the API key, which starts empty in both.
 *
 * @param props The form's id (its buttons are in the dialog's footer), the connection being edited, the fields, and Continue.
 * @returns The form.
 */
export function ConnectionForm({
    id,
    editing,
    isChecking,
    error,
    accountNumber,
    apiKey,
    onAccountNumberChange,
    onApiKeyChange,
    onContinue,
}: ConnectionFormProps) {
    const form = useConnectionForm({ editing, accountNumber, apiKey, isChecking, onContinue });

    return (
        <ConnectionFormView
            id={id}
            identifiers={form.identifiers}
            editing={editing}
            error={error}
            isMissing={form.isMissing}
            accountNumber={accountNumber}
            apiKey={apiKey}
            onAccountNumberChange={onAccountNumberChange}
            onApiKeyChange={onApiKeyChange}
            onSubmit={form.submit}
        />
    );
}
