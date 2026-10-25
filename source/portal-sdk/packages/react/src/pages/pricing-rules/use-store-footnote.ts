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

import { roundingWords } from '../../lib/price-rounding';
import { useGetSettingsQuery } from '../settings/api';

/** What `useStoreFootnote` returns. */
export type StoreFootnote = ReturnType<typeof useStoreFootnote>;

/**
 * The store settings the examples' footnote names: whether the MAP floor is on, and the rounding in words. An unset floor is on.
 *
 * @param ruleFloor The rule's own MAP floor override; null or undefined inherits the store's.
 * @returns Whether the floor applies to this rule, and the rounding in words.
 */
export function useStoreFootnote(ruleFloor: boolean | null | undefined) {
    const settings = useGetSettingsQuery();
    const setting = (key: string) => settings.currentData?.settings.find(row => row.key === key)?.value;
    const isStoreFloorOn = setting('enforce_map_floor') !== false;

    return {
        isFloorOn: ruleFloor ?? isStoreFloorOn,
        rounding: roundingWords(setting('price_rounding')),
    };
}
