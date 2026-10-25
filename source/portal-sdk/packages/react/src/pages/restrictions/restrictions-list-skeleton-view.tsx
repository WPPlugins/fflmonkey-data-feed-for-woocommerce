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

import { RestrictionsListHead } from './restrictions-list-view';
import { LoadingStatus, SkeletonRows, type SkeletonColumn } from '../../shared/skeleton';
import { t } from '../../i18n/index';

/** Each row's cells while the exclusions load: the name and the words as wide as real ones, then the count, the switch and the buttons. */
const COLUMNS: readonly SkeletonColumn[] = [
    { width: [200, 150, 230] },
    { width: [340, 260, 300] },
    { cellClassName: 'ex-num-col', barClassName: 'ex-skeleton-count' },
    { cellClassName: 'ex-on-col', barClassName: 'dp-skeleton-switch' },
    { cellClassName: 'ex-actions-col', barClassName: 'ex-skeleton-actions' },
];

/**
 * The advanced exclusions while they load: the table's real header over rows shaped like exclusions.
 *
 * @returns The table, and a status line for screen readers.
 */
export function RestrictionsListSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading exclusions…')} />
            <table className="table ex-list" aria-busy="true">
                <RestrictionsListHead />
                <SkeletonRows columns={COLUMNS} rows={3} />
            </table>
        </>
    );
}
