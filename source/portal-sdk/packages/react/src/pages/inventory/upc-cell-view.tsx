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

import type { MerchantInventoryItem } from './api';
import { syncTag } from './inventory-model';
import { t } from '../../i18n/index';

type UpcCellProps = { data?: MerchantInventoryItem; node?: { rowPinned?: 'top' | 'bottom' | null } };

/**
 * A row's UPC, with a tag after it when a connection keeps the row current; the new row at the top says what to type.
 *
 * @param props The row and its node, as the grid passes them.
 * @returns The UPC and its tag, the new row's hint, or nothing for a row without data.
 */
export function UpcCell({ data, node }: UpcCellProps) {
    if (!data) return null;

    if (node?.rowPinned === 'top' && data.upc === '') {
        return <span className="inv-draft-hint">{t('Type a UPC to add a product…')}</span>;
    }

    const tag = syncTag(data.source);

    return (
        <span className="inv-upc">
            {data.upc}
            {tag && (
                <span className="inv-tag" title={tag.title}>
                    {tag.label}
                    <span className="inv-sr-only">: {tag.title}</span>
                </span>
            )}
        </span>
    );
}
