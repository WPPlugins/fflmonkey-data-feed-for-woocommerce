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

import type { FastBoundConnection } from './fastbound';
import type { ConnectionFormIdentifiers } from './use-connection-form';
import { t } from '../../i18n/index';

type ConnectionFormViewProps = {
    id: string;
    identifiers: ConnectionFormIdentifiers;
    editing: FastBoundConnection | undefined;
    error: string | null;
    isMissing: boolean;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onSubmit: (event: FormEvent) => void;
};

/**
 * Step 1's markup: the account number and the API key (never filled in).
 *
 * @param props The fields, the ids, what is wrong, and the handlers.
 * @returns The form, whose buttons sit in the dialog's footer.
 */
export function ConnectionFormView({
    id,
    identifiers,
    editing,
    error,
    isMissing,
    accountNumber,
    apiKey,
    onAccountNumberChange,
    onApiKeyChange,
    onSubmit,
}: ConnectionFormViewProps) {
    return (
        <form id={id} className="form-table" onSubmit={onSubmit} noValidate>
            {error && (
                <div className="notice notice-error" role="alert">
                    <p>{error}</p>
                </div>
            )}
            {isMissing && !error && (
                <div className="notice notice-error" role="alert">
                    <p>
                        {editing
                            ? t('Enter your FastBound account number.')
                            : t('Enter your FastBound account number and API key.')}
                    </p>
                </div>
            )}

            <div className="form-row">
                <label className="form-label" htmlFor={identifiers.account} style={{ flexBasis: 130 }}>
                    {t('Account number')}
                </label>
                <div className="form-field">
                    <input
                        id={identifiers.account}
                        type="text"
                        className="input"
                        style={{ width: '100%' }}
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

            <div className="form-row" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor={identifiers.key} style={{ flexBasis: 130 }}>
                    {t('API key')}
                </label>
                <div className="form-field">
                    <input
                        id={identifiers.key}
                        type="password"
                        className="input"
                        style={{ width: '100%' }}
                        value={apiKey}
                        onChange={event => onApiKeyChange(event.currentTarget.value)}
                        autoComplete="new-password"
                        spellCheck={false}
                        required={editing === undefined}
                        aria-describedby={editing ? identifiers.keyHint : undefined}
                    />
                    {editing && (
                        <p id={identifiers.keyHint} className="description">
                            {t('Leave blank to keep the current key, which ends in {digits}.', { digits: editing.api_key_last_four })}
                        </p>
                    )}
                </div>
            </div>
        </form>
    );
}
