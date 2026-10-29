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

import type { Ref } from 'react';

import { LoadingStatus, SkeletonBar, SkeletonRows, type SkeletonColumn } from '../../shared/skeleton';
import { t } from '../../i18n/index';

/** Each row's cells while the inventory loads, in the grid's columns: the photo, the name, UPC, SKU, stock, price, cost, notes and the delete. */
const COLUMNS: readonly SkeletonColumn[] = [
    { width: 40, height: 40 },
    { width: [240, 190, 260] },
    { width: 100 },
    { width: 70 },
    { width: 36 },
    { width: 60 },
    { width: 60 },
    { width: [120, 80, 140] },
    { width: 20, height: 20 },
];

/**
 * The page while the inventory loads: its title, the buttons' place, and a table with the grid's headings over rows shaped
 * like the stock.
 *
 * @param props The page's box, where the grid's sheet attaches; absent while the page's chunk itself loads.
 * @returns The page's skeleton.
 */
export function InventorySkeletonView({ pageBox }: { pageBox?: Ref<HTMLDivElement> }) {
    return (
        <div className="content-wrapper" ref={pageBox}>
            <div className="content-header">
                <h3>{t('In-house inventory')}</h3>
                <div className="content-header__actions" aria-hidden="true">
                    <SkeletonBar width={320} height={30} />
                </div>
            </div>
            <LoadingStatus label={t('Loading inventory…')} />
            <table className="table inv-skeleton" aria-busy="true">
                <thead>
                    <tr>
                        <th style={{ width: 60 }}>{t('Image')}</th>
                        <th>{t('Name')}</th>
                        <th>UPC</th>
                        <th>SKU</th>
                        <th>{t('Stock')}</th>
                        <th>{t('Price')}</th>
                        <th>{t('Cost')}</th>
                        <th>{t('Notes')}</th>
                        <th aria-label={t('Delete')} />
                    </tr>
                </thead>
                <SkeletonRows columns={COLUMNS} rows={8} />
            </table>
        </div>
    );
}
