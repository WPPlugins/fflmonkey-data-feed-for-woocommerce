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

import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import { ConfirmDialogView } from './confirm-dialog-view';
import type { AskForConfirmation } from './confirm-options';
import { useConfirmDialog } from './use-confirm-dialog';

export type { ConfirmOptions } from './confirm-options';

const ConfirmContext = createContext<AskForConfirmation | null>(null);

/** The screens' replacement for `window.confirm`: `if (!(await confirm({ title }))) return;` */
export function useConfirm(): AskForConfirmation {
    const ask = useContext(ConfirmContext);

    if (!ask) {
        throw new Error('useConfirm() requires <ConfirmProvider> above it.');
    }

    return ask;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
    const dialog = useConfirmDialog();

    return (
        <ConfirmContext.Provider value={dialog.ask}>
            {children}
            <ConfirmDialogView
                dialogRef={dialog.dialogRef}
                backdropHandlers={dialog.backdropHandlers}
                openRequest={dialog.openRequest}
                typedWord={dialog.typedWord}
                isTypedWordMissing={dialog.isTypedWordMissing}
                onTypedWordChange={dialog.setTypedWord}
                onConfirm={dialog.confirm}
                onCancel={dialog.cancel}
                onEscape={dialog.escape}
                onClose={dialog.handleClose}
            />
        </ConfirmContext.Provider>
    );
}
