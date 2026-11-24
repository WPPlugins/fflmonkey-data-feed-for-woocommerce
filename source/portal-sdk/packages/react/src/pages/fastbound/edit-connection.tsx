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

import { ConnectionHeadingView } from './connection-heading-view';
import { EditConnectionFormView } from './edit-connection-view';
import type { FastBoundConnection, FastBoundUser, SaveFastBoundBody } from './fastbound';
import { useEditConnection } from './use-edit-connection';
import { t } from '../../i18n/index';

type EditConnectionProps = {
    connection: FastBoundConnection;
    users: FastBoundUser[] | null;
    docsUrl: string;
    syncEveryMinutes: number;
    saveError: string | null;
    isSaving: boolean;
    onSave: (body: SaveFastBoundBody) => Promise<void>;
    onCancel: () => void;
};

/**
 * The edit face: Edit FastBound connection, what FastBound does, and the form, which starts on the stored account
 * number with the key blank.
 *
 * @param props The connection, its account's users, the docs link, the save's state and the handlers.
 * @returns The face.
 */
export function EditConnection({ connection, users, docsUrl, syncEveryMinutes, saveError, isSaving, onSave, onCancel }: EditConnectionProps) {
    const form = useEditConnection({ connection, users, isSaving, onSave });

    return (
        <>
            <ConnectionHeadingView title={t('Edit FastBound connection')} syncEveryMinutes={syncEveryMinutes} />
            <EditConnectionFormView
                identifiers={form.identifiers}
                docsUrl={docsUrl}
                keyLastFour={connection.api_key_last_four}
                syncEveryMinutes={syncEveryMinutes}
                problem={form.problem ?? saveError}
                isBusy={isSaving || form.isChecking}
                isChecking={form.isChecking}
                accountNumber={form.accountNumber}
                apiKey={form.apiKey}
                users={form.users}
                user={form.user}
                onAccountNumberChange={form.setAccountNumber}
                onApiKeyChange={form.setApiKey}
                onUserChange={form.setUser}
                onSubmit={event => void form.submit(event)}
                onCancel={onCancel}
            />
        </>
    );
}
