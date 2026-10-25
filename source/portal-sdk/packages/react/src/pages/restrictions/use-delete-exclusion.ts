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

import { useConfirm } from '../../shared/confirm-dialog';

import { useDeleteRestrictionMutation, type ProductRestriction } from './api';
import { displayName } from './exclusion';
import { t } from '../../i18n/index';

/**
 * Deleting an exclusion: asked first, with what it means for the store, then done.
 *
 * @returns The id being deleted, if any, and the delete.
 */
export function useDeleteExclusion() {
    const confirm = useConfirm();
    const [deleteRule] = useDeleteRestrictionMutation();
    const [busyId, setBusyId] = useState<number | null>(null);

    const remove = async (rule: ProductRestriction) => {
        const isConfirmed = await confirm({
            title: t('Delete “{name}”?', { name: displayName(rule) }),
            body:
                rule.restriction_type === 'only_show'
                    ? t('Products it was holding back will start going to your store.')
                    : t('Products it excludes will go back to your store, unless another exclusion also matches them.'),
            confirmLabel: t('Delete'),
            destructive: true,
        });

        if (!isConfirmed) return;

        setBusyId(rule.id);
        try {
            await deleteRule({ id: rule.id }).unwrap();
            toast.success(t('Deleted “{name}”. Your store is being updated.', { name: displayName(rule) }));
        } catch {
            toast.error(t('Could not delete that exclusion.'));
        } finally {
            setBusyId(null);
        }
    };

    return { busyId, remove };
}
