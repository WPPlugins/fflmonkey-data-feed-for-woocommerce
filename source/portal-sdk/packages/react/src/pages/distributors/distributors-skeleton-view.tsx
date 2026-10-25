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

import { DistributorsTableHead } from './distributors-table-head';
import { LoadingStatus, SkeletonBar, SkeletonRows, type SkeletonColumn } from '../../shared/skeleton';
import { t } from '../../i18n/index';

/** Each row's cells while the distributors load: the tile and name, the status pill, the buttons. */
const COLUMNS: readonly SkeletonColumn[] = [
    { width: [240, 200, 260], height: 52 },
    { width: 110, height: 24 },
    { width: 176, height: 30, cellClassName: 'actions-col', barClassName: 'dist-skeleton-actions' },
];

/** About as many rows as there are distributors, so the page does not jump when they arrive. */
const ROW_COUNT = 8;

/**
 * The board while it loads: the search box's place, then the table's real headings over rows shaped like distributors.
 *
 * @returns The board's skeleton.
 */
export function DistributorsSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading distributors…')} />
            <div className="dist-toolbar" aria-hidden="true">
                <div className="search-box">
                    <SkeletonBar height={30} className="dist-skeleton-search" />
                </div>
            </div>
            <table className="table distributors-table" aria-busy="true">
                <DistributorsTableHead />
                <SkeletonRows columns={COLUMNS} rows={ROW_COUNT} />
            </table>
        </>
    );
}
