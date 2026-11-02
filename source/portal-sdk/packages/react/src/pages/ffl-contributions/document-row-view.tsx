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


import { t } from '../../i18n/index';

import type { DocumentRow } from './dealer-documents-model';

/**
 * One document as a row of the Dealer licences table: one line, and a second for why it waits when there is a reason.
 * The dealer's cell names the file it came from when hovered.
 *
 * @param props.row The row.
 * @returns The row.
 */
export function DocumentRowView({ row }: { row: DocumentRow }) {
    return (
        <tr>
            <td className={row.isDealerKnown ? 'dl-dealer' : 'dl-dealer is-file'} title={row.fileName}>
                {row.dealerName}
            </td>
            <td className="dl-number">{row.licenseNumber}</td>
            <td>{row.kind}</td>
            <td>{row.location}</td>
            <td data-label={t('Expires')}>{row.expires}</td>
            <td className="dl-status">
                <span className="dl-status-word">{row.status}</span>
                {row.why !== '' && <span className="dl-why">{row.why}</span>}
            </td>
            <td className="dl-uploaded" data-label={t('Uploaded')}>{row.uploaded}</td>
        </tr>
    );
}
