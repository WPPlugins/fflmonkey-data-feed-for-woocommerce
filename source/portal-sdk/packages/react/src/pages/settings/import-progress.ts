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

/**
 * How far the first import got, in products.
 *
 * @param imported Products written so far.
 * @param total Products expected, or 0 when unknown.
 * @returns "22 of about 100 products", or "22 products" without a total.
 */
export function importProgress(imported: number, total: number): string {
    const done = imported.toLocaleString('en-US');

    return total > 0
        ? t('{done} of about {total} products', { done, total: total.toLocaleString('en-US') })
        : t('{count} products', { count: done });
}
