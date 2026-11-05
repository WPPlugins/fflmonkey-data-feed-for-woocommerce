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

import { useGetSettingsQuery, useUpsertSettingMutation } from '../../settings/api';
import { KEEP_OUT_OF_STOCK, keepsOutOfStock } from './out-of-stock-model';
import { t } from '../../../i18n/index';

/** The built-in "Out of stock everywhere" exclusion's state, as the Exclusions page draws it. */
export type KeepOutOfStock = ReturnType<typeof useKeepOutOfStock>;

/**
 * The built-in "Out of stock everywhere" exclusion: on while the store leaves out the products nobody has in stock,
 * off while it keeps them.
 *
 * @returns Whether the backend knows the setting, whether the exclusion is on, whether it is saving, and its switch.
 */
export function useKeepOutOfStock() {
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

    const toggle = () => (keeps === true
        ? save(false, t('Products nobody has in stock now leave your store until a distributor has some.'))
        : save(true, t('Products nobody has in stock now stay in your store, marked Out of stock.')));

    return { isAvailable: keeps !== null, isOn: keeps !== true, isSaving, toggle };
}
