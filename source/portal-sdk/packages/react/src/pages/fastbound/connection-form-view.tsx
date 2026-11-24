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

import type { FormEvent } from 'react';

import { CredentialsFieldsView, type CredentialsIdentifiers } from './credentials-fields-view';
import { DocsLinkView } from './docs-link-view';
import { t } from '../../i18n/index';

type ConnectionFormViewProps = {
    identifiers: CredentialsIdentifiers;
    docsUrl: string;
    error: string | null;
    isMissing: boolean;
    isChecking: boolean;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onSubmit: (event: FormEvent) => void;
};

/**
 * Step 1's form: the account number and the API key, then Continue and where to find them. Continue is keyed apart from
 * step 2's Connect, so a second click on it cannot land on that one.
 *
 * @param props The fields, the ids, what is wrong, whether the check is out, and the handlers.
 * @returns The form.
 */
export function ConnectionFormView({
    identifiers,
    docsUrl,
    error,
    isMissing,
    isChecking,
    accountNumber,
    apiKey,
    onAccountNumberChange,
    onApiKeyChange,
    onSubmit,
}: ConnectionFormViewProps) {
    return (
        <form className="fb-form" onSubmit={onSubmit} noValidate>
            {error && (
                <div className="notice notice-error" role="alert">
                    <p>{error}</p>
                </div>
            )}
            {isMissing && !error && (
                <div className="notice notice-error" role="alert">
                    <p>{t('Enter your FastBound account number and API key.')}</p>
                </div>
            )}

            <CredentialsFieldsView
                identifiers={identifiers}
                accountNumber={accountNumber}
                apiKey={apiKey}
                keyHint={null}
                onAccountNumberChange={onAccountNumberChange}
                onApiKeyChange={onApiKeyChange}
            />

            <div className="form-actions fb-actions">
                <button key="continue" type="submit" className="button button-primary" disabled={isChecking}>
                    {isChecking ? t('Checking…') : t('Continue')}
                </button>
                <DocsLinkView docsUrl={docsUrl} />
            </div>
        </form>
    );
}
