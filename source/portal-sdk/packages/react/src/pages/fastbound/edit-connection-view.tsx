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

import { CredentialsFieldsView } from './credentials-fields-view';
import { DocsLinkView } from './docs-link-view';
import type { FastBoundUser } from './fastbound';
import { everyMinutes } from './fastbound-model';
import type { EditIdentifiers } from './use-edit-connection';
import { UserChoiceView } from './user-choice-view';
import { t } from '../../i18n/index';

type EditConnectionViewProps = {
    identifiers: EditIdentifiers;
    docsUrl: string;
    keyLastFour: string;
    syncEveryMinutes: number;
    problem: string | null;
    isBusy: boolean;
    isChecking: boolean;
    accountNumber: string;
    apiKey: string;
    /** The account's users, or null while the page has not read them. */
    users: FastBoundUser[] | null;
    user: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onUserChange: (value: string) => void;
    onSubmit: (event: FormEvent) => void;
    onCancel: () => void;
};

/**
 * Edit's form: the account number, the key (blank keeps the stored one), the FastBound user when the page has the
 * account's users, then Save, Cancel and where to find the credentials.
 *
 * @param props The ids, the fields, what is wrong, what is in flight, and the handlers.
 * @returns The form.
 */
export function EditConnectionFormView({
    identifiers,
    docsUrl,
    keyLastFour,
    syncEveryMinutes,
    problem,
    isBusy,
    isChecking,
    accountNumber,
    apiKey,
    users,
    user,
    onAccountNumberChange,
    onApiKeyChange,
    onUserChange,
    onSubmit,
    onCancel,
}: EditConnectionViewProps) {
    return (
        <form className="fb-form" onSubmit={onSubmit} noValidate>
            {problem && (
                <div className="notice notice-error" role="alert">
                    <p>{problem}</p>
                </div>
            )}

            <CredentialsFieldsView
                identifiers={identifiers}
                accountNumber={accountNumber}
                apiKey={apiKey}
                keyHint={t('Leave blank to keep the current key, which ends in {digits}.', { digits: keyLastFour })}
                onAccountNumberChange={onAccountNumberChange}
                onApiKeyChange={onApiKeyChange}
            />

            {users !== null && (
                <div className="form-row">
                    {users.length > 0 ? (
                        <label className="form-label" htmlFor={identifiers.user}>
                            {t('FastBound user')}
                        </label>
                    ) : (
                        <span className="form-label">{t('FastBound user')}</span>
                    )}
                    <div className="form-field">
                        {users.length > 0 ? (
                            <UserChoiceView id={identifiers.user} hintId={identifiers.userHint} users={users} user={user} onUserChange={onUserChange} />
                        ) : (
                            <p className="description">
                                {t('This FastBound account has no active users, so live updates stay off. FFL Monkey still reads it {when}.', { when: everyMinutes(syncEveryMinutes) })}
                            </p>
                        )}
                    </div>
                </div>
            )}

            <div className="form-actions fb-actions">
                <button type="submit" className="button button-primary" disabled={isBusy}>
                    {isChecking ? t('Checking…') : isBusy ? t('Saving…') : t('Save')}
                </button>
                <button type="button" className="button-secondary" onClick={onCancel} disabled={isBusy}>
                    {t('Cancel')}
                </button>
                <DocsLinkView docsUrl={docsUrl} />
            </div>
        </form>
    );
}
