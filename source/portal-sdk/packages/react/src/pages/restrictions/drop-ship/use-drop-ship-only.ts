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
import { DROP_SHIP_ONLY, sellsOnlyDropShip } from './drop-ship-model';
import { t } from '../../../i18n/index';

/** The built-in "Not drop-shippable" exclusion's state, as the Exclusions page draws it. */
export type DropShipOnly = ReturnType<typeof useDropShipOnly>;

/**
 * The built-in "Not drop-shippable" exclusion: on while the store sells only what a distributor will drop-ship.
 *
 * @returns Whether the backend knows the setting, whether the exclusion is on, whether it is saving, and its switch.
 */
export function useDropShipOnly() {
    const { currentData } = useGetSettingsQuery();
    const [upsertSetting, { isLoading: isSaving }] = useUpsertSettingMutation();
    const isDropShipOnly = sellsOnlyDropShip(currentData?.settings);

    const save = async (value: boolean, success: string) => {
        try {
            await upsertSetting({ key: DROP_SHIP_ONLY, value }).unwrap();
            toast.success(success);
        } catch {
            toast.error(t('Could not save that. Try again in a moment.'));
        }
    };

    const toggle = () => (isDropShipOnly === true
        ? save(false, t('Products no distributor will drop-ship now return to your website.'))
        : save(true, t('Products no distributor will drop-ship now leave your website.')));

    return { isAvailable: isDropShipOnly !== null, isOn: isDropShipOnly === true, isSaving, toggle };
}
