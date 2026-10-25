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
 * The credentials form's modal dialog.
 *
 * @param props        The dialog's props.
 * @param props.dialog What the dialog shows and its handlers.
 * @returns The dialog.
 */
export function CredentialsDialog({ dialog }: { dialog: BoardDialog }) {
    const controls = useCredentialsDialog(dialog.editing, dialog.onClose);
    const editing = dialog.editing;

    return (
        <dialog
            ref={controls.dialogRef}
            {...controls.backdrop}
            onClose={controls.handleClose}
            aria-labelledby="credentials-dialog-title"
            className="credentials-dialog"
        >
            {editing && (
                <AccountForm
                    key={editing.slug}
                    slug={editing.slug}
                    name={editing.name}
                    logoUrl={editing.logo_url}
                    isUpdating={dialog.isUpdating}
                    phase={dialog.phase}
                    isVerified={dialog.isVerified}
                    serverError={dialog.error}
                    onCancel={controls.closeDialog}
                    onSubmit={dialog.onSubmit}
                    fields={editing.credential_fields ?? []}
                />
            )}
        </dialog>
    );
}
