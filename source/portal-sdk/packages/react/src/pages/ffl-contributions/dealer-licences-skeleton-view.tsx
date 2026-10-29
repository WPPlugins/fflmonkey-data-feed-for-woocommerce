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
import { LoadingStatus, SkeletonBar, SkeletonRows, type SkeletonColumn } from '../../shared/skeleton';

import { DocumentTableHeadView } from './document-table-head-view';

/** Each row's cells while the documents load, as wide as real ones: the dealer, the number, the document, where, the expiry, the status and the upload's date. */
export const DOCUMENT_SKELETON_COLUMNS: readonly SkeletonColumn[] = [
    { width: [170, 130, 190] },
    { width: 120 },
    { width: [80, 70, 80] },
    { width: [100, 80, 110] },
    { width: 70 },
    { width: [140, 110, 160] },
    { width: 70 },
];

/** The filters' bars: All, On file, Being checked and Could not read, with their counts. */
const FILTER_WIDTHS = [44, 70, 108, 112];

/** How tall the drop area stands. */
const DROP_AREA_HEIGHT = 168;

/**
 * The Dealer licences tab while it loads: the card's real head and table header over bars where the drop area, the
 * filters and the documents go.
 *
 * @returns The card, and a status line for screen readers.
 */
export function DealerLicencesSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading contributions…')} />
            <div className="transfers dl dl-skeleton" aria-busy="true">
                <section className="transfers-card">
                    <div className="transfers-card-head">
                        <div>
                            <h2>{t('Dealer licences')}</h2>
                            <p className="transfers-sub">
                                {t('Licences and SOT stamps of dealers you have worked with, as many as you have. FFL Monkey reads each one and matches it to ATF\'s list of licensees.')}
                            </p>
                        </div>
                        <input type="search" disabled placeholder={t('Search dealer, number or city')} aria-label={t('Search dealer licences')} />
                    </div>
                    <div className="dl-upload" aria-hidden="true">
                        <SkeletonBar width="100%" height={DROP_AREA_HEIGHT} />
                    </div>
                    <div className="dl-filters" aria-hidden="true">
                        {FILTER_WIDTHS.map((width, index) => (
                            <SkeletonBar key={index} width={width} />
                        ))}
                    </div>
                    <table className="dl-rows" aria-hidden="true">
                        <DocumentTableHeadView />
                        <SkeletonRows columns={DOCUMENT_SKELETON_COLUMNS} rows={5} />
                    </table>
                </section>
            </div>
        </>
    );
}
