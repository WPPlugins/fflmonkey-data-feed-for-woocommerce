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
import type { FastBoundCheck } from './fastbound';
import { accountLine, type FastBoundChoices } from './fastbound-model';
import { useChoicesForm } from './use-choices-form';

type ChoicesFormProps = {
    found: FastBoundCheck;
    syncEveryMinutes: number;
    isSaving: boolean;
    error: string | null;
    onSubmit: (choices: FastBoundChoices) => void | Promise<void>;
    onBack: () => void;
};

/**
 * Step 2, what to list: starts from the backend's suggestion.
 *
 * @param props What the check found, how often the backend reads FastBound, the save's state, the submit and Back.
 * @returns The form.
 */
export function ChoicesForm({ found, syncEveryMinutes, isSaving, error, onSubmit, onBack }: ChoicesFormProps) {
    const form = useChoicesForm({ found, isSaving, onSubmit });

    return (
        <ChoicesFormView
            formRef={form.formRef}
            identifiers={form.identifiers}
            problem={error ?? form.unticked}
            account={accountLine(found.account)}
            users={found.users}
            offeredAcquireTypes={form.offeredAcquireTypes}
            offeredLocations={form.offeredLocations}
            syncEveryMinutes={syncEveryMinutes}
            isSaving={isSaving}
            user={form.user}
            listing={form.listing}
            onUserChange={form.setUser}
            onAcquireTypeToggle={form.toggleAcquireType}
            onLocationToggle={form.toggleLocation}
            onIncludeUsedChange={form.setIncludeUsed}
            onSubmit={form.submit}
            onBack={onBack}
        />
    );
}
