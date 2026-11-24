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

import { t } from '../../i18n/index';

/** The ids tying the credentials' labels and hint to their fields. */
export type CredentialsIdentifiers = { account: string; key: string; keyHint: string };

type CredentialsFieldsViewProps = {
    identifiers: CredentialsIdentifiers;
    accountNumber: string;
    apiKey: string;
    /** Under the key while editing: that a blank key keeps the stored one. Null while connecting, when the key is required. */
    keyHint: string | null;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
};

/**
 * The account number and the API key, a row each; the key is typed, never filled in, never shown back.
 *
 * @param props The ids, the fields, the key's hint, and what typing does.
 * @returns The two rows.
 */
export function CredentialsFieldsView({ identifiers, accountNumber, apiKey, keyHint, onAccountNumberChange, onApiKeyChange }: CredentialsFieldsViewProps) {
    return (
        <>
            <div className="form-row">
                <label className="form-label" htmlFor={identifiers.account}>
                    {t('Account number')}
                </label>
                <div className="form-field">
                    <input
                        id={identifiers.account}
                        type="text"
                        className="input input-large"
                        maxLength={32}
                        value={accountNumber}
                        onChange={event => onAccountNumberChange(event.currentTarget.value)}
                        autoComplete="off"
                        spellCheck={false}
                        required
                        autoFocus
                    />
                </div>
            </div>

            <div className="form-row">
                <label className="form-label" htmlFor={identifiers.key}>
                    {t('API key')}
                </label>
                <div className="form-field">
                    <input
                        id={identifiers.key}
                        type="password"
                        className="input input-large"
                        value={apiKey}
                        onChange={event => onApiKeyChange(event.currentTarget.value)}
                        autoComplete="new-password"
                        spellCheck={false}
                        required={keyHint === null}
                        aria-describedby={keyHint === null ? undefined : identifiers.keyHint}
                    />
                    {keyHint !== null && (
                        <p id={identifiers.keyHint} className="description">
                            {keyHint}
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
