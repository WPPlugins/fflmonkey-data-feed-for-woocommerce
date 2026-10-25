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

type DiscardDraftCellProps = { isBlank: boolean; onDiscard: () => void };

/**
 * Discard in the new row's last column, once something is typed in it.
 *
 * @param props Whether the new row is blank, and what Discard does.
 * @returns The button, or nothing for a blank row.
 */
export function DiscardDraftCell({ isBlank, onDiscard }: DiscardDraftCellProps) {
    if (isBlank) return null;

    return (
        <button type="button" className="inv-discard" onClick={onDiscard}>
            {t('Discard')}
        </button>
    );
}
