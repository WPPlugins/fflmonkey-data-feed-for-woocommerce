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

/** The "Out of stock everywhere" tile's state, as the Exclusions page draws it. */
export type KeepOutOfStock = ReturnType<typeof useKeepOutOfStock>;

/**
 * The "Out of stock everywhere" tile: whether the store keeps the products nobody has in stock, and the switch.
 *
 * @returns Whether the backend knows the setting, whether it is on, whether it is saving, and the switch.
 */
export function useKeepOutOfStock() {
    const { currentData } = useGetSettingsQuery();
    const [upsertSetting, { isLoading: isSaving }] = useUpsertSettingMutation();
    const isOn = keepsOutOfStock(currentData?.settings);

    const toggle = async () => {
        const next = isOn !== true;

        try {
            await upsertSetting({ key: KEEP_OUT_OF_STOCK, value: next }).unwrap();
            toast.success(next
                ? t('Products nobody has in stock now stay in your store, marked Out of stock.')
                : t('Products nobody has in stock now leave your store until a distributor has some.'));
        } catch {
            toast.error(t('Could not save that. Try again in a moment.'));
        }
    };

    return { isAvailable: isOn !== null, isOn: isOn === true, isSaving, toggle };
}
