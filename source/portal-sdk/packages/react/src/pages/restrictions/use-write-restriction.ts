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

import { useConfirm } from '../../shared/confirm-dialog';

import {
    useCreateRestrictionMutation,
    useUpdateRestrictionMutation,
    type ProductRestriction,
    type ProductRestrictionInput,
} from './api';
import { t } from '../../i18n/index';

/** A refused save, whichever server guard refused it. */
export type SaveError = {
    message?: string;
    data?: { message?: string; error?: string; confirm_token?: string };
};

/**
 * Writes the rule, answering each "save anyway?" guard the server raises with a confirmation.
 *
 * @param editing The saved exclusion to update, or null to create one; `write` may name another exclusion to update instead.
 * @returns A writer that resolves true when saved, false when the merchant declined, and throws on any other failure.
 */
export function useWriteRestriction(editing: ProductRestriction | null) {
    const confirm = useConfirm();
    const [createRule] = useCreateRestrictionMutation();
    const [updateRule] = useUpdateRestrictionMutation();

    const write = async (body: ProductRestrictionInput, target: ProductRestriction | null = editing): Promise<boolean> => {
        try {
            if (target) {
                await updateRule({ id: target.id, body }).unwrap();
            } else {
                await createRule(body).unwrap();
            }
            return true;
        } catch (failure) {
            const refusal = failure as SaveError;

            if (refusal.data?.error === 'catalogue_wipe_confirmation_required' && refusal.data.confirm_token) {
                const isConfirmed = await confirm({ title: t('Save it anyway?'), body: refusal.data.message, confirmLabel: t('Save anyway') });
                return isConfirmed ? write({ ...body, confirm_token: refusal.data.confirm_token }, target) : false;
            }
            if (refusal.data?.error === 'zero_match_confirmation_required') {
                const isConfirmed = await confirm({ title: t('Save it anyway?'), body: refusal.data.message, confirmLabel: t('Save anyway') });
                return isConfirmed ? write({ ...body, acknowledge_zero_match: true }, target) : false;
            }

            throw failure;
        }
    };

    return write;
}
