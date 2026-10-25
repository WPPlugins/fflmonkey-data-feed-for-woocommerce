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

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import type { CredentialFieldDto } from './api';
import { credentialsFrom } from './distributors-model';
import { distributorGuide, type DistributorGuide } from './guides';
import type { CredentialsInput } from './use-distributors-board';
import { t } from '../../i18n/index';

/** What the form needs to know. */
export type AccountFormInput = {
    slug: string;
    name: string;
    fields: CredentialFieldDto[];
    serverError: string | null;
    onSubmit: (input: CredentialsInput) => void;
};

/** The form's state and handlers. */
export type AccountFormState = {
    values: Record<string, string>;
    isRefused: boolean;
    shownError: string | null;
    guide: DistributorGuide | null;
    isMasked: (field: CredentialFieldDto) => boolean;
    setValue: (key: string, value: string) => void;
    toggleReveal: (key: string) => void;
    submit: (event: FormEvent) => void;
};

/** How long the refusal shake runs. */
const REFUSED_SHAKE_MS = 450;

/**
 * The credentials form: the typed values, which secrets are revealed, the refusal shake and the submit check.
 *
 * @param input The distributor and the form's callbacks.
 * @returns The form's state and handlers.
 */
export function useAccountForm({ slug, name, fields, serverError, onSubmit }: AccountFormInput): AccountFormState {
    const [values, setValues] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [isRefused, setIsRefused] = useState(false);
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (!serverError) return;
        setIsRefused(true);
        const timer = window.setTimeout(() => setIsRefused(false), REFUSED_SHAKE_MS);
        return () => window.clearTimeout(timer);
    }, [serverError]);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const credentials = credentialsFrom(fields, values);

        if (Object.keys(credentials).length !== fields.length) {
            setError(t('Fill in every field for {name}.', { name }));
            return;
        }

        setError(null);
        onSubmit({ slug, credentials });
    };

    return {
        values,
        isRefused,
        shownError: error ?? serverError,
        guide: distributorGuide(slug),
        isMasked: field => field.secret && !revealed[field.key],
        setValue: (key, value) => setValues(previous => ({ ...previous, [key]: value })),
        toggleReveal: key => setRevealed(previous => ({ ...previous, [key]: !previous[key] })),
        submit,
    };
}
