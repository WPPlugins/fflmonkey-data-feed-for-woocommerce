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

import { productCount } from '../exclusion-words';
import type { KeepOutOfStock } from './use-keep-out-of-stock';
import { t } from '../../../i18n/index';

type OutOfStockRuleRowProps = {
    rule: KeepOutOfStock;
    /** How many products nobody has in stock, or undefined while counting or from a backend that does not count them. */
    count: number | undefined;
};

/**
 * The built-in exclusion every store starts with, first in the Advanced exclusions table: what it leaves out, how many, and its switch.
 *
 * @param props The exclusion's state and its count.
 * @returns The table row.
 */
export function OutOfStockRuleRow({ rule, count }: OutOfStockRuleRowProps) {
    return (
        <tr className={rule.isOn ? undefined : 'is-off'}>
            <td>
                <span className="ex-title">{t('Out of stock everywhere')}</span>
                {!rule.isOn && <span className="ex-tag">{t('Off')}</span>}
            </td>
            <td>{t('Stock is 0 at every distributor')}</td>
            <td className="ex-num-col">{count === undefined ? '…' : productCount(count)}</td>
            <td className="ex-on-col">
                <button
                    type="button"
                    role="switch"
                    className="pr-switch"
                    aria-checked={rule.isOn}
                    aria-label={t('{name} on', { name: t('Out of stock everywhere') })}
                    disabled={rule.isSaving}
                    onClick={() => void rule.toggle()}
                />
            </td>
            <td className="ex-actions-col" />
        </tr>
    );
}
