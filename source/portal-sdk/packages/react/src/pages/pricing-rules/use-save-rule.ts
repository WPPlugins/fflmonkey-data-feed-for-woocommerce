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

import { toast } from 'sonner';

import { useConfirm } from '../../shared/confirm-dialog';
import {
    useCreatePricingRuleMutation,
    useUpdatePricingRuleMutation,
    type PricingRule,
    type PricingRuleInput,
    type ZeroMatchError,
} from './api';
import { failureMessage } from './request-failure';
import { t } from '../../i18n/index';

/** What a refused save rejects with, which may be the zero-match 422. */
type SaveFailure = {
    message?: string;
    data?: { message?: string; error?: string } & Partial<ZeroMatchError>;
};

/**
 * Saving a rule: an update for the rule being edited, a create otherwise. A rule that matches nothing is saved only after the merchant says so.
 *
 * @param editing The rule being edited, or null for a new one.
 * @param afterSave Called once the save went through, to move on.
 * @returns The submit handler, which calls its `beforeLeave` between the save and `afterSave`, and whether a save is in flight.
 */
export function useSaveRule(editing: PricingRule | null, afterSave: () => void) {
    const confirm = useConfirm();
    const [createRule, createState] = useCreatePricingRuleMutation();
    const [updateRule, updateState] = useUpdatePricingRuleMutation();

    const persist = async (body: PricingRuleInput) => {
        if (editing) {
            await updateRule({ id: editing.id, body }).unwrap();
            toast.success(t('Rule updated.'));
            return;
        }
        await createRule(body).unwrap();
        toast.success(t('Rule created.'));
    };

    // The form's changes are saved: clear them first, or the move back to the list is asked about.
    const save = async (body: PricingRuleInput, beforeLeave: () => void) => {
        await persist(body);
        beforeLeave();
        afterSave();
    };

    const saveAcknowledged = async (input: PricingRuleInput, beforeLeave: () => void) => {
        try {
            await save({ ...input, acknowledge_zero_match: true }, beforeLeave);
        } catch (caught) {
            toast.error(failureMessage(caught, t('Save failed')));
        }
    };

    const submit = async (input: PricingRuleInput, beforeLeave: () => void) => {
        try {
            await save(input, beforeLeave);
        } catch (caught) {
            const failure = caught as SaveFailure;

            if (failure.data?.error === 'zero_match_confirmation_required') {
                const isConfirmed = await confirm({
                    title: t('Save it anyway?'),
                    body: failure.data.message,
                    confirmLabel: t('Save anyway'),
                });

                if (!isConfirmed) return;
                await saveAcknowledged(input, beforeLeave);
                return;
            }

            toast.error(failureMessage(caught, 'Save failed'));
        }
    };

    return { submit, isSaving: createState.isLoading || updateState.isLoading };
}
