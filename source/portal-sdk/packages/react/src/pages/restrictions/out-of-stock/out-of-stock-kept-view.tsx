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

import type { KeepOutOfStock } from './use-keep-out-of-stock';
import { t } from '../../../i18n/index';

/**
 * Under the Advanced exclusions once "Out of stock everywhere" is deleted: what the store does instead, and the way back.
 *
 * @param props The exclusion's state.
 * @returns The line.
 */
export function OutOfStockKeptView({ rule }: { rule: KeepOutOfStock }) {
    return (
        <p className="ex-dim ex-kept">
            {t('Products nobody has in stock stay in your store, marked Out of stock.')}{' '}
            <button type="button" className="ex-link" disabled={rule.isSaving} onClick={() => void rule.restore()}>
                {t('Leave them out')}
            </button>
        </p>
    );
}
