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

import { useId, useState, type FormEvent } from 'react';

import { editSaveBody, isOtherAccount } from './connection-model';
import type { CredentialsIdentifiers } from './credentials-fields-view';
import { useCheckFastBoundMutation, type FastBoundConnection, type FastBoundUser, type SaveFastBoundBody } from './fastbound';
import { failureMessage } from './fastbound-errors';
import { checkFastBoundBody } from './fastbound-model';
import { t } from '../../i18n/index';

type UseEditConnectionOptions = {
    connection: FastBoundConnection;
    /** The stored account's users, as the page read them; null until it has. */
    users: FastBoundUser[] | null;
    isSaving: boolean;
    onSave: (body: SaveFastBoundBody) => Promise<void>;
};

/** The users the form offers, and the account number they belong to. */
type Offered = { account: string; users: FastBoundUser[] };

/** The ids tying Edit's labels and hints to their fields. */
export type EditIdentifiers = CredentialsIdentifiers & { user: string; userHint: string };

/**
 * Edit, in one step: the account number, a new key or none, and the FastBound user, saved together. A new account
 * number is checked with FastBound first, since its users are not the stored account's: when the user chosen is not
 * one of them, the form offers them and says so instead of saving.
 *
 * @param options The connection being edited, its account's users, the save and whether it is out.
 * @returns The ids, the fields and their setters, the users offered and the one chosen, what is wrong, and the submit.
 */
export function useEditConnection({ connection, users, isSaving, onSave }: UseEditConnectionOptions) {
    const identifiers: EditIdentifiers = { account: useId(), key: useId(), keyHint: useId(), user: useId(), userHint: useId() };
    const [accountNumber, setAccountNumber] = useState(connection.account_number);
    const [apiKey, setApiKey] = useState('');
    const [checked, setChecked] = useState<Offered | null>(null);
    const [user, setUser] = useState(connection.audit_user_email ?? '');
    const [problem, setProblem] = useState<string | null>(null);
    const [check, checkState] = useCheckFastBoundMutation();
    const offered = checked ?? (users === null ? null : { account: connection.account_number, users });
    const chosenUser = chosenFrom(offered?.users ?? null, user);

    /**
     * The users of the account number typed: those the form holds, else FastBound's answer for a new account number.
     *
     * @returns The users, null when none are known and none are needed, or false when the check was refused.
     */
    const usersForAccount = async (): Promise<FastBoundUser[] | null | false> => {
        if (offered !== null && offered.account === accountNumber.trim()) return offered.users;
        if (!isOtherAccount(connection, accountNumber)) return null;

        try {
            const found = await check(checkFastBoundBody(accountNumber, apiKey)).unwrap();
            setChecked({ account: accountNumber.trim(), users: found.users });

            return found.users;
        } catch (refusal) {
            setProblem(failureMessage(refusal, t('FastBound could not be checked. Try again.')));

            return false;
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();

        if (isSaving || checkState.isLoading) return;

        if (accountNumber.trim() === '') {
            setProblem(t('Enter your FastBound account number.'));

            return;
        }

        setProblem(null);
        const accountUsers = await usersForAccount();

        if (accountUsers === false) return;

        if (accountUsers !== null && accountUsers.length > 0 && !isAmong(accountUsers, chosenUser)) {
            setUser(accountUsers[0].email);
            setProblem(t('FastBound does not list that user as active on this account. Choose another.'));

            return;
        }

        await onSave(editSaveBody(connection, accountNumber, apiKey, accountUsers !== null && accountUsers.length > 0 ? chosenUser : ''));
    };

    return {
        identifiers,
        accountNumber,
        setAccountNumber,
        apiKey,
        setApiKey,
        users: offered?.users ?? null,
        user: chosenUser,
        setUser,
        problem,
        isChecking: checkState.isLoading,
        submit,
    };
}

/**
 * Whether an email is one of the users, as FastBound compares them.
 *
 * @param users The account's users.
 * @param email The email.
 * @returns True when one of them has it, whatever its case.
 */
function isAmong(users: FastBoundUser[], email: string): boolean {
    return users.some(candidate => candidate.email.toLowerCase() === email.toLowerCase());
}

/**
 * The user the form shows chosen: the one chosen when the account has them, else its first.
 *
 * @param users The account's users, or null while unknown.
 * @param email The user chosen, or stored.
 * @returns The email the select holds.
 */
function chosenFrom(users: FastBoundUser[] | null, email: string): string {
    if (users === null || users.length === 0) return email;

    return users.find(candidate => candidate.email.toLowerCase() === email.toLowerCase())?.email ?? users[0].email;
}
