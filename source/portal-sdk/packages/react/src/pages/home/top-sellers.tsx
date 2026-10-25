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

import { money, type SalesTop } from './sales';
import { t } from '../../i18n/index';

/** The month's best-selling products, by units and sales. */
export function TopSellers({ rows, period, currency }: { rows: SalesTop[]; period: string; currency: string }) {
    return (
        <section className="hd-card">
            <div className="hd-card__head">
                <div>
                    <h4>{t('Top sellers')}</h4>
                    <p>{period}</p>
                </div>
            </div>
            {rows.length === 0 ? (
                <p className="hd-muted">{t('Nothing sold yet this month.')}</p>
            ) : (
                <table className="hd-table">
                    <thead>
                        <tr>
                            <th>{t('Product')}</th>
                            <th className="num">{t('Units')}</th>
                            <th className="num">{t('Sales')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(row => (
                            <tr key={row.name}>
                                <td>{row.name}</td>
                                <td className="num">{row.units.toLocaleString()}</td>
                                <td className="num">{money(row.sales, true, currency)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}
