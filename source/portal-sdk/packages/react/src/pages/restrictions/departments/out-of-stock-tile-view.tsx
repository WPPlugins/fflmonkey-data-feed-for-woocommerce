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

import { PackageX } from 'lucide-react';

import { productCount } from '../exclusion-words';
import type { KeepOutOfStock } from './use-keep-out-of-stock';
import { t } from '../../../i18n/index';

type OutOfStockTileProps = {
    keep: KeepOutOfStock;
    /** How many products nobody has in stock, or undefined from a backend that does not count them. */
    count: number | undefined;
};

/**
 * The "Out of stock everywhere" tile beside the departments: on, the products nobody has in stock stay in the store,
 * marked Out of stock.
 *
 * @param props The setting's state and switch, and the count.
 * @returns The tile, or nothing when the backend does not know the setting.
 */
export function OutOfStockTile({ keep, count }: OutOfStockTileProps) {
    if (!keep.isAvailable) return null;

    return (
        <div className="dp-tile dp-tile--stock">
            <div className="dp-tile__row">
                <span className="dp-ico" aria-hidden="true"><PackageX strokeWidth={1.8} /></span>
                <span className="dp-tile__name">
                    <b>{t('Out of stock everywhere')}</b>
                    {count !== undefined && <small>{productCount(count)}</small>}
                </span>
                <button
                    type="button"
                    role="switch"
                    className="dp-switch"
                    aria-checked={keep.isOn}
                    aria-label={t('Keep products nobody has in stock, marked Out of stock')}
                    disabled={keep.isSaving}
                    onClick={() => void keep.toggle()}
                />
            </div>
        </div>
    );
}
