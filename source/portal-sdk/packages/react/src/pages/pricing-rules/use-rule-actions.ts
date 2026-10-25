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
import { useDeletePricingRuleMutation, useUpdatePricingRuleMutation, type PricingRule } from './api';
import { failureMessage } from './request-failure';
import { t } from '../../i18n/index';

/**
 * The switch and the Delete button on a rule's row.
 *
 * @returns The toggle, which sends the whole rule back with `disabled` flipped, and the delete, which asks first.
 */
export function useRuleActions() {
    const [updateRule] = useUpdatePricingRuleMutation();
    const [deleteRule] = useDeletePricingRuleMutation();
    const confirm = useConfirm();

    const toggle = async (rule: PricingRule) => {
        const { id, ...rest } = rule;
        try {
            await updateRule({
                id,
                body: { ...rest, disabled: !rule.disabled, acknowledge_zero_match: true },
            }).unwrap();
            toast.success(rule.disabled ? t('{name} is on.', { name: rule.name }) : t('{name} is paused.', { name: rule.name }));
        } catch (caught) {
            toast.error(failureMessage(caught, t('Could not change the rule')));
        }
    };

    const remove = async (id: number) => {
        const isConfirmed = await confirm({
            title: t('Delete this pricing rule?'),
            body: t('Its products move to the next rule that matches them, or to your default margin (their cost, if you have none), and your store’s prices update on their own. To stop it for a while, turn it off with its switch instead.'),
            confirmLabel: t('Delete'),
            destructive: true,
        });

        if (!isConfirmed) return;
        try {
            await deleteRule({ id }).unwrap();
            toast.success(t('Rule deleted.'));
        } catch (caught) {
            toast.error(failureMessage(caught, 'Delete failed'));
        }
    };

    return { toggle, remove };
}
