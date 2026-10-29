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

import { useConfirm } from '../../../shared/confirm-dialog';
import { useGetSettingsQuery, useUpsertSettingMutation } from '../../settings/api';
import { KEEP_OUT_OF_STOCK, keepsOutOfStock } from './out-of-stock-model';
import { t } from '../../../i18n/index';

/** The built-in "Out of stock everywhere" exclusion's state, as the Exclusions page draws it. */
export type KeepOutOfStock = ReturnType<typeof useKeepOutOfStock>;

/**
 * The built-in "Out of stock everywhere" exclusion: there while the store leaves out the products nobody has in stock,
 * deleted when it keeps them, and put back from the line that says so.
 *
 * @returns Whether the backend knows the setting, whether the store keeps those products, whether it is saving, Delete and the way back.
 */
export function useKeepOutOfStock() {
    const confirm = useConfirm();
    const { currentData } = useGetSettingsQuery();
    const [upsertSetting, { isLoading: isSaving }] = useUpsertSettingMutation();
    const keeps = keepsOutOfStock(currentData?.settings);

    const save = async (keep: boolean, success: string) => {
        try {
            await upsertSetting({ key: KEEP_OUT_OF_STOCK, value: keep }).unwrap();
            toast.success(success);
        } catch {
            toast.error(t('Could not save that. Try again in a moment.'));
        }
    };

    const remove = async () => {
        const isConfirmed = await confirm({
            title: t('Delete “{name}”?', { name: t('Out of stock everywhere') }),
            body: t('Products nobody has in stock will stay in your store, marked Out of stock.'),
            confirmLabel: t('Delete'),
            destructive: true,
        });

        if (!isConfirmed) return;

        await save(true, t('Products nobody has in stock now stay in your store, marked Out of stock.'));
    };

    const restore = () => save(false, t('Products nobody has in stock now leave your store until a distributor has some.'));

    return { isAvailable: keeps !== null, isKept: keeps === true, isSaving, remove, restore };
}
