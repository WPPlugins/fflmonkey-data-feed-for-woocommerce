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

import { AccountForm } from './account-form';
import { useCredentialsDialog } from './use-credentials-dialog';
import type { BoardDialog } from './use-distributors-board';

/**
 * The credentials form's modal dialog, fading in and out.
 *
 * @param props        The dialog's props.
 * @param props.dialog What the dialog shows and its handlers.
 * @returns The dialog.
 */
export function CredentialsDialog({ dialog }: { dialog: BoardDialog }) {
    const controls = useCredentialsDialog(dialog);
    const shown = controls.shown;
    const editing = shown?.editing ?? null;

    return (
        <dialog
            ref={controls.dialogRef}
            {...controls.backdrop}
            onClose={controls.handleClose}
            onCancel={controls.escape}
            aria-labelledby="credentials-dialog-title"
            className="credentials-dialog"
        >
            {shown && editing && (
                <AccountForm
                    key={editing.slug}
                    slug={editing.slug}
                    name={editing.name}
                    logoUrl={editing.logo_url}
                    isUpdating={shown.isUpdating}
                    phase={shown.phase}
                    isVerified={shown.isVerified}
                    serverError={shown.error}
                    onCancel={dialog.onClose}
                    onSubmit={shown.onSubmit}
                    fields={editing.credential_fields ?? []}
                />
            )}
        </dialog>
    );
}
