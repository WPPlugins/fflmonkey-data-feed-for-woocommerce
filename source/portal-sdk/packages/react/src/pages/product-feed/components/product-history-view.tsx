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
import { LoadingStatus, SkeletonRows, type SkeletonColumn } from '../../../shared/skeleton';
import type { ProductHistory } from '../hooks/use-product-history';

/** Each row's cells while the log loads: when, then what happened. */
const SKELETON_COLUMNS: readonly SkeletonColumn[] = [
    { width: 110, cellClassName: 'pf-log-when' },
    { width: [340, 260, 380] },
];

/**
 * The product page's log: when and what happened, newest first, and Show older while older lines remain.
 *
 * @param props The log's state, from `useProductHistory`.
 * @returns The log's markup.
 */
export function ProductHistoryView({ history }: { history: ProductHistory }) {
    return (
        <section className="pf-log" aria-label={t('Log')}>
            <h3 className="pf-detail-bare-title">{t('Log')}</h3>

            {history.status === 'loading' && (
                <>
                    <LoadingStatus label={t('Loading the log…')} />
                    <table className="table pf-log-table" aria-busy="true">
                        <ProductHistoryHead />
                        <SkeletonRows columns={SKELETON_COLUMNS} rows={3} />
                    </table>
                </>
            )}
            {history.status === 'error' && <p className="pf-log-note">{t('Could not load the log.')}</p>}
            {history.status === 'loaded' && history.lines.length === 0 && (
                <p className="pf-log-note">{t('Nothing is recorded for this product yet.')}</p>
            )}

            {history.lines.length > 0 && (
                <>
                    <table className="table pf-log-table">
                        <ProductHistoryHead />
                        <tbody>
                            {history.lines.map(line => (
                                <tr key={line.key}>
                                    <td className="pf-log-when">{line.when}</td>
                                    <td>
                                        {line.what}
                                        {line.why && <span className="pf-log-why"> {line.why}</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <p className="pf-log-foot">
                        {history.hasOlder && (
                            <button type="button" className="pf-link-btn" onClick={history.showOlder} disabled={history.isLoadingOlder}>
                                {history.isLoadingOlder ? t('Loading…') : t('Show older')}
                            </button>
                        )}
                        <span>{t("Your store's price, stock and visibility go back {days} days.", { days: history.storeDays })}</span>
                    </p>
                </>
            )}
        </section>
    );
}

/**
 * The log table's headings, the same while it loads.
 *
 * @returns The head.
 */
function ProductHistoryHead() {
    return (
        <thead>
            <tr>
                <th className="pf-log-when">{t('When')}</th>
                <th>{t('What happened')}</th>
            </tr>
        </thead>
    );
}
