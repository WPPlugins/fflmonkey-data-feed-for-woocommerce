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

import type { MouseEvent } from 'react';

import { t } from '../../i18n/index';

import type { TransferRow } from './use-ffl-transfers';

/**
 * One open transfer: the order and buyer, the dealer and why it stands there, the status, how long it has waited, and the next step.
 *
 * @param props.row The transfer in words.
 * @param props.onOpen Opens the order.
 * @returns The table row.
 */
export function TransferRowView({ row, onOpen }: { row: TransferRow; onOpen: (href: string | null) => void }) {
    const stop = (event: MouseEvent) => event.stopPropagation();

    return (
        <tr className={row.href ? 'is-linked' : undefined} onClick={() => onOpen(row.href)}>
            <td>
                <span className="transfers-order">{row.orderLabel}</span>
                <span className="transfers-buyer">{row.buyerName}</span>
            </td>
            <td>
                <span className="transfers-dealer">{row.dealerName}</span>
                <span className="transfers-why">{row.why}</span>
            </td>
            <td>
                <span className={`transfers-pill is-${row.tone}`}>{row.status}</span>
            </td>
            <td>
                <span className={`transfers-age${row.isLate ? ' is-late' : ''}`}>{row.waited}</span>
            </td>
            <td>
                {row.href ? (
                    <a className={`transfers-btn${row.next.isPrimary ? ' is-primary' : ''}`} href={row.href} onClick={stop}>
                        {row.next.label}
                    </a>
                ) : (
                    <span className="transfers-why">{t('Open it from your orders')}</span>
                )}
            </td>
        </tr>
    );
}
