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

import type { CredentialFieldDto, DistributorAccountRow, DistributorRow } from './api';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** Where the credentials dialog is: the form, the live check, or the result. */
export type ConnectPhase = 'form' | 'checking' | 'connected';

/** How long the "connected" state stays on screen before the dialog closes. */
export const CONNECTED_HOLD_MS = 1400;

/** After this long, the waiting line says it is still waiting. */
export const SLOW_AFTER_MS = 6000;

/** The colour of a status pill. */
export type StatusTone = 'ok' | 'warn' | 'error' | 'off';

/** A row's connection status, as the pill shows it. */
export type ConnectionStatus = { tone: StatusTone; text: string };

/** What the disconnect confirmation asks. */
export type DisconnectQuestion = {
    title: string;
    body: string;
    confirmLabel: string;
    destructive: boolean;
};

/** A refused request, as RTK Query hands it over. */
/**
 * The message a refused request carries.
 *
 * @param failure  What the mutation threw.
 * @param fallback The message when the failure carries none.
 * @returns The server's message, its error code, the client message or the fallback.
 */
export function failureMessage(failure: unknown, fallback: string): string {
    return explainFailure(failure, fallback);
}

/**
 * The distributors whose name or slug contains the search, alphabetically.
 *
 * @param distributors Every distributor.
 * @param search       What the merchant typed.
 * @returns The matching distributors, sorted by name.
 */
export function visibleDistributors(distributors: DistributorRow[], search: string): DistributorRow[] {
    const query = search.trim().toLowerCase();
    const matches = (distributor: DistributorRow) =>
        query === '' || distributor.name.toLowerCase().includes(query) || distributor.slug.toLowerCase().includes(query);

    return distributors.filter(matches).sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * The toast raised when a distributor accepts or stores a login.
 *
 * @param name       The distributor's name.
 * @param isVerified Whether the distributor checked the login.
 * @returns The sentence.
 */
export function connectedMessage(name: string, isVerified: boolean): string {
    return isVerified
        ? t('{name} connected.', { name })
        : t('{name} connected. We cannot check {name} logins automatically, so make sure these details are right.', { name });
}

/**
 * The toast raised when a distributor is disconnected.
 *
 * @param name           The distributor's name.
 * @param remainingCount How many distributors stay connected.
 * @returns The sentence.
 */
export function disconnectedMessage(name: string, remainingCount: number): string {
    return remainingCount === 0
        ? t('{name} disconnected. No distributors are connected, so nothing will sync into your store.', { name })
        : t('{name} disconnected.', { name });
}

/**
 * The confirmation shown before a distributor is disconnected.
 *
 * @param name The distributor's name.
 * @returns The question.
 */
export function disconnectQuestion(name: string): DisconnectQuestion {
    return {
        title: t('Disconnect {name}?', { name }),
        body: t('Products only {name} carries are set to draft in your store, not deleted, and come back if you connect it again. The account details you saved for {name} are deleted.', { name }),
        confirmLabel: t('Disconnect'),
        destructive: true,
    };
}

/**
 * A row's connection status.
 *
 * @param isSelected Whether the licence has the distributor selected.
 * @param account    The stored account, or null.
 * @returns The pill's tone and text.
 */
export function connectionStatusOf(isSelected: boolean, account: DistributorAccountRow | null): ConnectionStatus {
    if (!isSelected) {
        return { tone: 'off', text: t('Not connected') };
    }

    if (!account) {
        return { tone: 'error', text: t('Needs credentials') };
    }

    if (account.credentials_invalid) {
        return { tone: 'error', text: t('Update credentials') };
    }

    return account.credentials_validated_at
        ? { tone: 'ok', text: t('Connected') }
        : { tone: 'warn', text: t('Not verified') };
}

/**
 * The first two letters of a name, shown when a logo is missing.
 *
 * @param name The distributor's name.
 * @returns The initials, upper-cased.
 */
export function initialsOf(name: string): string {
    return name.slice(0, 2).toUpperCase();
}

/**
 * The trimmed, non-empty values the merchant typed, keyed by field.
 *
 * @param fields The fields the distributor declares.
 * @param values What was typed, by field key.
 * @returns The credentials to send.
 */
export function credentialsFrom(fields: CredentialFieldDto[], values: Record<string, string>): Record<string, string> {
    const credentials: Record<string, string> = {};

    for (const field of fields) {
        const value = (values[field.key] ?? '').trim();

        if (value !== '') credentials[field.key] = value;
    }

    return credentials;
}

/**
 * The dialog's heading verb.
 *
 * @param phase      Where the dialog is.
 * @param isUpdating Whether the distributor already holds a login.
 * @returns Connected, Connecting, Update or Connect.
 */
export function headingVerb(phase: ConnectPhase, isUpdating: boolean): string {
    if (phase === 'connected') return t('Connected');
    if (phase === 'checking') return t('Connecting');

    return isUpdating ? t('Update') : t('Connect');
}

/**
 * The progress panel's title.
 *
 * @param name       The distributor's name.
 * @param isDone     Whether the check has finished.
 * @param isVerified Whether the distributor checked the login.
 * @returns The title.
 */
export function progressTitle(name: string, isDone: boolean, isVerified: boolean): string {
    if (!isDone) return t('Checking your details with {name}', { name });

    return isVerified ? t('Connected to {name}', { name }) : t('Saved for {name}', { name });
}

/**
 * The progress panel's line under the title.
 *
 * @param isDone     Whether the check has finished.
 * @param isVerified Whether the distributor checked the login.
 * @param isSlow     Whether the check has run past SLOW_AFTER_MS.
 * @returns The line.
 */
export function progressDetail(isDone: boolean, isVerified: boolean, isSlow: boolean): string {
    if (isDone) {
        return isVerified
            ? t('They accepted your login. Their products will start arriving in your store shortly.')
            : t('We cannot check this login automatically, so make sure it is right.');
    }

    return isSlow
        ? t('Still waiting for them to answer. This can take up to 15 seconds.')
        : t('Signing in to their system. This usually takes a few seconds.');
}
