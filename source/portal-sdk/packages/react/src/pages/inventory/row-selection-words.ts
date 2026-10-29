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

import { t, tn } from '../../i18n/index';

/** What deleting the ticked rows says, and whether it went wrong. */
export type DeleteOutcome = { isFailure: boolean; sentence: string };

/**
 * What deleting the ticked rows says: all gone, none, or some.
 *
 * @param deleted How many rows were deleted.
 * @param total   How many were ticked.
 * @returns Whether it went wrong, and the sentence.
 */
export function deleteOutcome(deleted: number, total: number): DeleteOutcome {
    if (deleted === total) {
        return { isFailure: false, sentence: tn('{count} row deleted', '{count} rows deleted', deleted) };
    }

    if (deleted === 0) {
        return { isFailure: true, sentence: tn('The row could not be deleted. Try again.', 'None of the {count} rows could be deleted. Try again.', total) };
    }

    return { isFailure: true, sentence: t('{deleted} of {count} rows deleted. Try the rest again.', { deleted: String(deleted), count: String(total) }) };
}
