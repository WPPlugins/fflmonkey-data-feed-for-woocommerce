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

import { LoadingStatus, SkeletonRows, type SkeletonColumn } from '../../shared/skeleton';
import { RulesTableHead } from './rules-table-head';
import { t } from '../../i18n/index';

/** Each row's cells while the rules load: the order, the rule's name, its price, its switch and its buttons. */
const COLUMNS: readonly SkeletonColumn[] = [
    { width: 48, height: 20 },
    { width: [220, 180, 250] },
    { width: [150, 120, 170] },
    { width: 36, height: 20 },
    { width: 190, height: 28 },
];

/**
 * The rules while they load: the table's real headings over three rows shaped like rules.
 *
 * @returns The table, and a status line for screen readers.
 */
export function RulesTableSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading rules…')} />
            <table className="table" aria-busy="true">
                <RulesTableHead />
                <SkeletonRows columns={COLUMNS} rows={3} />
            </table>
        </>
    );
}
