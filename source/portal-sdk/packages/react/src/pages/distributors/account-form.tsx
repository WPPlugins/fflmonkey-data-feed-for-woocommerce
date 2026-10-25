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

import type { CredentialFieldDto } from './api';
import { AccountFormHeader } from './account-form-header';
import { ConnectingPanel } from './connecting-panel';
import { CredentialField } from './credential-field';
import type { ConnectPhase } from './distributors-model';
import { Icon } from './icon';
import { useAccountForm } from './use-account-form';
import type { CredentialsInput } from './use-distributors-board';
import { t } from '../../i18n/index';

/** The form's props. */
type AccountFormProps = {
    slug: string;
    name: string;
    logoUrl: string | null;
    isUpdating: boolean;
    phase: ConnectPhase;
    isVerified: boolean;
    serverError: string | null;
    onCancel: () => void;
    onSubmit: (input: CredentialsInput) => void;
    fields: CredentialFieldDto[];
};

/**
 * Credentials for one distributor, as the fields its adapter declares, or the live check once submitted.
 *
 * @param props             The form's props.
 * @param props.slug        The distributor's slug.
 * @param props.name        The distributor's name.
 * @param props.logoUrl     The distributor's logo, or null.
 * @param props.isUpdating  Whether a login is already stored.
 * @param props.phase       Where the dialog is.
 * @param props.isVerified  Whether the distributor checked the login.
 * @param props.serverError The backend's refusal, shown beside the fields.
 * @param props.onCancel    Closes the dialog.
 * @param props.onSubmit    Sends the credentials.
 * @param props.fields      The fields the distributor declares.
 * @returns The form, or the progress panel.
 */
export function AccountForm(props: AccountFormProps) {
    const { slug, name, logoUrl, isUpdating, phase, isVerified, onCancel, fields } = props;
    const form = useAccountForm(props);

    const header = (
        <AccountFormHeader name={name} logoUrl={logoUrl} isUpdating={isUpdating} phase={phase} onCancel={onCancel} />
    );

    if (phase !== 'form') {
        return (
            <div className="account-form cred-form">
                {header}
                <div className="cred-body">
                    <ConnectingPanel name={name} logoUrl={logoUrl} phase={phase} isVerified={isVerified} />
                </div>
            </div>
        );
    }

    return (
        <form
            onSubmit={form.submit}
            className={form.isRefused ? 'account-form cred-form is-refused' : 'account-form cred-form'}
            autoComplete="off"
        >
            {header}

            <div className="cred-body">
                {fields.length === 0 ? (
                    <p className="cred-error">
                        <Icon name="alert" />
                        {t('We do not yet know which credentials {name} expects. Please contact support.', { name })}
                    </p>
                ) : (
                    fields.map((field, position) => (
                        <CredentialField
                            key={field.key}
                            field={field}
                            inputId={`cred-${slug}-${position}`}
                            value={form.values[field.key] ?? ''}
                            isMasked={form.isMasked(field)}
                            onChange={value => form.setValue(field.key, value)}
                            onToggleReveal={() => form.toggleReveal(field.key)}
                        />
                    ))
                )}

                {form.shownError && (
                    <p role="alert" className="cred-error">
                        <Icon name="alert" />
                        {form.shownError}
                    </p>
                )}

                {form.guide && (
                    <p className="cred-guide">
                        <a href={form.guide.href} target="_blank" rel="noopener">
                            {form.guide.label}
                        </a>
                    </p>
                )}
            </div>

            <footer className="cred-foot">
                <button type="button" className="button-secondary" onClick={onCancel}>
                    {t('Cancel')}
                </button>
                <button type="submit" className="button button-primary cred-submit" disabled={fields.length === 0}>
                    <Icon name={isUpdating ? 'edit' : 'plug'} />
                    {isUpdating ? t('Update') : t('Connect')}
                </button>
            </footer>
        </form>
    );
}
