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

import { KeyCellView } from './key-cell-view';
import { useKeyCell } from './use-key-cell';
import { abbreviateKey } from './widget-keys-model';

/**
 * A key in the table: shortened on screen, copied in full.
 *
 * @param props The full key.
 * @returns The cell's content.
 */
export function KeyCell({ value }: { value: string }) {
    const keyCell = useKeyCell(value);

    return <KeyCellView shortValue={abbreviateKey(value)} hasCopied={keyCell.hasCopied} onCopy={keyCell.copy} />;
}
