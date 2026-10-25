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

import { useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';
import { useConfirm } from '../../shared/confirm-dialog';

import {
    useDeleteWidgetKeyMutation,
    useGetWidgetKeysQuery,
    useMintWidgetKeyMutation,
    useRevokeWidgetKeyMutation,
    useUpdateWidgetKeyMutation,
    type WidgetKey,
} from './api';
import { deleteQuestion, failureMessage, revokeQuestion, type WidgetKeyInput } from './widget-keys-model';

/**
 * The widget keys screen's state: the list, the form being shown or editing, and the actions.
 *
 * @returns Everything the screen renders and the handlers for its buttons.
 */
export function useWidgetKeys() {
    const { currentData, isFetching, isError, error } = useGetWidgetKeysQuery();
    const form = useWidgetKeyFormState();
    const saving = useSaveWidgetKey(form.editing, form.closeForm);
    const removal = useRemoveWidgetKey();

    return {
        currentData,
        isLoading: isFetching && !currentData,
        isError,
        error,
        editing: form.editing,
        isFormShown: form.isFormShown,
        isSaving: saving.isSaving,
        toggleForm: form.toggleForm,
        startMinting: form.startMinting,
        startEditing: form.startEditing,
        closeForm: form.closeForm,
        submit: saving.submit,
        revokeKey: removal.revokeKey,
        deleteKey: removal.deleteKey,
    };
}

/**
 * Whether the form is shown, and which key it edits.
 *
 * @returns The form's state and the handlers that open and close it.
 */
function useWidgetKeyFormState() {
    const [editing, setEditing] = useState<WidgetKey | null>(null);
    const [isFormShown, setIsFormShown] = useState(false);

    const startEditing = (key: WidgetKey) => {
        setEditing(key);
        setIsFormShown(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return {
        editing,
        isFormShown,
        toggleForm: () => {
            setEditing(null);
            setIsFormShown(isShown => !isShown);
        },
        startMinting: () => {
            setEditing(null);
            setIsFormShown(true);
        },
        startEditing,
        closeForm: () => {
            setIsFormShown(false);
            setEditing(null);
        },
    };
}

/**
 * Minting a new key or saving the one being edited, then closing the form.
 *
 * @param editing The key being edited, or null when minting.
 * @param closeForm Called once the save went through.
 * @returns Whether a save is running, and the submit action.
 */
function useSaveWidgetKey(editing: WidgetKey | null, closeForm: () => void) {
    const [mint, mintState] = useMintWidgetKeyMutation();
    const [update, updateState] = useUpdateWidgetKeyMutation();

    const save = async (input: WidgetKeyInput) => {
        if (editing) {
            await update({ id: editing.id, ...input }).unwrap();
            toast.success(t('Widget key updated.'));

            return;
        }

        await mint(input).unwrap();
        toast.success(t('Widget key minted.'));
    };

    const submit = async (input: WidgetKeyInput) => {
        try {
            await save(input);
            closeForm();
        } catch (error) {
            toast.error(failureMessage(error, t('Save failed')));
        }
    };

    return { isSaving: mintState.isLoading || updateState.isLoading, submit };
}

/**
 * Revoking and hard-deleting a key, each after a confirmation.
 *
 * @returns The two actions.
 */
function useRemoveWidgetKey() {
    const [revoke] = useRevokeWidgetKeyMutation();
    const [remove] = useDeleteWidgetKeyMutation();
    const confirm = useConfirm();

    const revokeKey = async (key: WidgetKey) => {
        const isConfirmed = await confirm(revokeQuestion(key));

        if (!isConfirmed) return;

        try {
            await revoke({ id: key.id }).unwrap();
            toast.success(t('{name} revoked.', { name: key.name }));
        } catch (error) {
            toast.error(failureMessage(error, t('Revoke failed')));
        }
    };

    const deleteKey = async (key: WidgetKey) => {
        const isConfirmed = await confirm(deleteQuestion(key));

        if (!isConfirmed) return;

        try {
            await remove({ id: key.id }).unwrap();
            toast.success(t('{name} deleted.', { name: key.name }));
        } catch (error) {
            toast.error(failureMessage(error, t('Delete failed')));
        }
    };

    return { revokeKey, deleteKey };
}
