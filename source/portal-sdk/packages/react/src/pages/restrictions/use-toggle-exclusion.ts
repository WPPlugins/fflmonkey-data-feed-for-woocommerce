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

import type { ProductRestriction } from './api';
import { displayName } from './exclusion';
import { useWriteRestriction } from './use-write-restriction';
import { t } from '../../i18n/index';

/**
 * The switch on an exclusion's row: sends the whole exclusion back with `disabled` flipped, asking first when the server would.
 *
 * @returns The id being switched, if any, and the toggle.
 */
export function useToggleExclusion() {
    const write = useWriteRestriction(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const toggle = async (rule: ProductRestriction) => {
        const { id, ...rest } = rule;
        const name = displayName(rule);

        setBusyId(id);
        try {
            const isSaved = await write({ ...rest, disabled: !rule.disabled, acknowledge_zero_match: true }, rule);

            if (!isSaved) return;

            toast.success(rule.disabled
                ? t('“{name}” is on. Your store is being updated.', { name })
                : t('“{name}” is off. Your store is being updated.', { name }));
        } catch {
            toast.error(t('Could not switch that exclusion.'));
        } finally {
            setBusyId(null);
        }
    };

    return { busyId, toggle };
}
