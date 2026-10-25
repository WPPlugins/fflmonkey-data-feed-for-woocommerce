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

import { t } from '../../../i18n/index';
import type { OwnStock, ProductDetailPayload } from '../api';
import { formatSeen } from '../lib/format';

/**
 * The "Available from" table: the merchant's own stock first when they have some, then one row per enabled distributor
 * that carries the product, with its SKU, cost, MAP, MSRP, stock and when it was last seen. A bare heading and table, so
 * the table's own head is the only header.
 *
 * @param props The product's distributor sources and the merchant's own stock, or null.
 * @returns The heading and the table.
 */
export function SourcesTableView({ sources, ownStock }: { sources: ProductDetailPayload['sources']; ownStock: OwnStock | null }) {
    return (
        <>
            <h3 className="pf-detail-bare-title">{t('Available from')}</h3>
            <table className="table pf-sources-table">
                <thead>
                    <tr>
                        <th>{t('Distributor')}</th>
                        <th>{t('Their SKU')}</th>
                        <th style={{ textAlign: 'right' }}>{t('Cost')}</th>
                        <th style={{ textAlign: 'right' }}>MAP</th>
                        <th style={{ textAlign: 'right' }}>MSRP</th>
                        <th style={{ textAlign: 'right' }}>{t('Stock')}</th>
                        <th title={t('When the distributor last sent us this cost and stock. For your own stock, when you last changed it.')}>{t('Updated')}</th>
                    </tr>
                </thead>
                <tbody>
                    {ownStock && <OwnStockRow ownStock={ownStock} />}
                    {sources.map(source => (
                        <tr key={(source.distributor_slug ?? '') + source.distributor_sku}>
                            <td className="pf-source-name">
                                <div className="pf-source-name-row">
                                    {source.logo_url && (
                                        <img
                                            src={source.logo_url}
                                            alt={source.distributor_name ?? ''}
                                            className="pf-source-logo"
                                        />
                                    )}
                                    <span>{source.distributor_name}</span>
                                </div>
                            </td>
                            <td className="pf-source-sku">{source.distributor_sku}</td>
                            <td className="pf-source-money">
                                {source.cost_price !== null ? `$${source.cost_price}` : t('None')}
                            </td>
                            <td className="pf-source-money pf-source-money-muted">
                                {source.map_price !== null ? `$${source.map_price}` : t('None')}
                            </td>
                            <td className="pf-source-money pf-source-money-muted">
                                {source.msrp_price !== null ? `$${source.msrp_price}` : t('None')}
                            </td>
                            <td className="pf-source-money">{source.stock}</td>
                            <td className="pf-source-meta">{formatSeen(source.last_seen_at)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}

/**
 * The merchant's own stock as a row of its own, above the distributors, with the price it sells at.
 *
 * @param props The own stock.
 * @returns The row.
 */
function OwnStockRow({ ownStock }: { ownStock: OwnStock }) {
    return (
        <tr className="pf-own-stock-row">
            <td className="pf-source-name">
                <div className="pf-source-name-row">
                    <span>{t('Your own stock')}</span>
                </div>
                <div className="pf-source-meta">{t('sells at {amount}', { amount: `$${ownStock.price}` })}</div>
            </td>
            <td className="pf-source-sku">{ownStock.sku ?? t('None')}</td>
            <td className="pf-source-money">{ownStock.cost_price !== null ? `$${ownStock.cost_price}` : t('None')}</td>
            <td className="pf-source-money pf-source-money-muted">{t('None')}</td>
            <td className="pf-source-money pf-source-money-muted">{t('None')}</td>
            <td className="pf-source-money">{ownStock.stock}</td>
            <td className="pf-source-meta">{formatSeen(ownStock.updated_at)}</td>
        </tr>
    );
}
