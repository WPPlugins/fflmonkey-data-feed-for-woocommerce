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
import { useConnectionForm } from './use-connection-form';

type ConnectionFormProps = {
    docsUrl: string;
    isChecking: boolean;
    error: string | null;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onContinue: () => void | Promise<void>;
};

/**
 * Step 1 of connecting: the account number and the API key, both required.
 *
 * @param props The docs link, the fields, the check's state, and Continue.
 * @returns The form.
 */
export function ConnectionForm({ docsUrl, isChecking, error, accountNumber, apiKey, onAccountNumberChange, onApiKeyChange, onContinue }: ConnectionFormProps) {
    const form = useConnectionForm({ accountNumber, apiKey, isChecking, onContinue });

    return (
        <ConnectionFormView
            identifiers={form.identifiers}
            docsUrl={docsUrl}
            error={error}
            isMissing={form.isMissing}
            isChecking={isChecking}
            accountNumber={accountNumber}
            apiKey={apiKey}
            onAccountNumberChange={onAccountNumberChange}
            onApiKeyChange={onApiKeyChange}
            onSubmit={form.submit}
        />
    );
}
