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

import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useConfirm } from '../../../shared/confirm-dialog';
import { useGetDepartmentsQuery, useSaveDepartmentsMutation, type Department } from '../api';
import type { SaveError } from '../use-write-restriction';
import { excludedIds, isSameOff, offFrom, withAll, withDepartment, type Off } from './departments-model';
import { useDepartmentSheet } from './use-department-sheet';
import { t } from '../../../i18n/index';

/** The department switches as a screen holds them. */
export type DepartmentSwitches = ReturnType<typeof useDepartments>;

/**
 * The department switches: what the store's distributors offer, what is turned off on screen, the side sheet a tile
 * opens, and the save.
 *
 * @returns The departments, the switches' state and their handlers.
 */
export function useDepartments() {
    const query = useGetDepartmentsQuery();
    const data = query.currentData;
    const saved = useMemo(() => offFrom(data?.excluded ?? []), [data]);
    const [draft, setDraft] = useState<Off | null>(null);
    const departments = data?.departments ?? [];
    const off = draft ?? saved;
    const save = useSaveDepartments(() => setDraft(null));
    const sheet = useDepartmentSheet(off, save.saveWith);

    return {
        departments,
        exclusionId: data?.exclusion_id ?? null,
        isLoading: query.isLoading,
        isError: query.isError,
        off,
        sheet,
        isDirty: draft !== null && !isSameOff(draft, saved),
        isSaving: save.isSaving,
        save: () => save.saveWith(off),
        /** A click anywhere on a tile's row opens its side sheet, unless it was on the switch or another control; focus comes back to the row's arrow. */
        openFromRow: (department: Department, target: EventTarget) => {
            if (target instanceof Element && target.closest('button, input, label')) return;

            const arrow = target instanceof Element ? target.closest('.dp-tile__row')?.querySelector<HTMLElement>('.dp-caret') : null;
            sheet.open(department, arrow ?? null);
        },
        setDepartment: (department: Department, isOn: boolean) => setDraft(withDepartment(off, department, isOn)),
        setAll: (isOn: boolean) => setDraft(withAll(departments, isOn)),
    };
}

/**
 * Saves a set of switches, answering the server's "empties your store" guard with a confirmation.
 *
 * @param onSaved Called once the server holds it.
 * @returns The save of a given set, resolving true when saved, and whether it is in flight.
 */
function useSaveDepartments(onSaved: () => void) {
    const [saveDepartments, saveState] = useSaveDepartmentsMutation();
    const confirm = useConfirm();

    const write = async (off: Off, confirmToken?: string): Promise<boolean> => {
        try {
            await saveDepartments({ categories: excludedIds(off), confirm_token: confirmToken }).unwrap();
            onSaved();

            return true;
        } catch (failure) {
            const refusal = failure as SaveError;

            if (refusal.data?.error === 'catalogue_wipe_confirmation_required' && refusal.data.confirm_token) {
                const isConfirmed = await confirm({ title: t('Save it anyway?'), body: refusal.data.message, confirmLabel: t('Save anyway') });

                return isConfirmed ? write(off, refusal.data.confirm_token) : false;
            }
            toast.error(t('Could not save what you sell, please try again'));

            return false;
        }
    };

    return { saveWith: (off: Off) => write(off), isSaving: saveState.isLoading };
}
