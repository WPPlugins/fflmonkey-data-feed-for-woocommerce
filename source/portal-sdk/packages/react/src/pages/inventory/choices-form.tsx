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

import { ChoicesFormView } from './choices-form-view';
import type { FastBoundCheck, FastBoundConnection } from './fastbound';
import { accountLine, type FastBoundChoices } from './fastbound-model';
import { useChoicesForm } from './use-choices-form';

type ChoicesFormProps = {
    id: string;
    found: FastBoundCheck;
    editing?: FastBoundConnection;
    syncEveryMinutes: number;
    isSaving: boolean;
    error: string | null;
    onSubmit: (choices: FastBoundChoices) => void | Promise<void>;
};

/**
 * Step 2, what to list: starts from the backend's suggestion when connecting, and from what is stored when editing.
 *
 * @param props The form's id (its buttons are in the dialog's footer), what the check found, the connection being edited, and the submit.
 * @returns The form.
 */
export function ChoicesForm({ id, found, editing, syncEveryMinutes, isSaving, error, onSubmit }: ChoicesFormProps) {
    const form = useChoicesForm({ found, editing, isSaving, onSubmit });

    return (
        <ChoicesFormView
            id={id}
            formRef={form.formRef}
            identifiers={form.identifiers}
            problem={error ?? form.unticked}
            account={accountLine(found.account)}
            users={found.users}
            offeredAcquireTypes={form.offeredAcquireTypes}
            offeredLocations={form.offeredLocations}
            syncEveryMinutes={syncEveryMinutes}
            user={form.user}
            acquireTypes={form.acquireTypes}
            locations={form.locations}
            includeUsed={form.includeUsed}
            onUserChange={form.setUser}
            onAcquireTypeToggle={form.toggleAcquireType}
            onLocationToggle={form.toggleLocation}
            onIncludeUsedChange={form.setIncludeUsed}
            onSubmit={form.submit}
        />
    );
}
