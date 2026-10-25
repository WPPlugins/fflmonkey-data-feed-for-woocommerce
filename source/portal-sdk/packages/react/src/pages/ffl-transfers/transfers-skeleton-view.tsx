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

/** The four tiles under the card's head: who the open transfers wait on. */
const TILE_COUNT = 4;

/** Each row's cells while the transfers load, as wide as real ones: the order, the dealer, the status, the wait and the next step. */
const COLUMNS: readonly SkeletonColumn[] = [
    { width: [70, 86, 62] },
    { width: [190, 150, 210] },
    { width: [110, 92, 120], height: 22 },
    { width: 46 },
    { width: [120, 96, 120], height: 30, barClassName: 'transfers-skeleton-next' },
];

/**
 * The Transfers tab while it loads: the card's real head over skeleton tiles and rows shaped like transfers.
 *
 * @returns The card, and a status line for screen readers.
 */
export function TransfersSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading transfers…')} />
            <div className="transfers transfers-skeleton" aria-busy="true">
                <section className="transfers-card">
                    <div className="transfers-card-head">
                        <div>
                            <h2>{t('Transfers')}</h2>
                            <p className="transfers-sub">{t('Every firearm order until it ships, by whom it waits on.')}</p>
                        </div>
                        <input type="search" disabled placeholder={t('Order, buyer or dealer')} aria-label={t('Search transfers')} />
                    </div>
                    <div className="transfers-tiles" aria-hidden="true">
                        {Array.from({ length: TILE_COUNT }, (_, index) => (
                            <div key={index} className="transfers-skeleton-tile">
                                <SkeletonBar width={34} height={26} />
                                <SkeletonBar width={[112, 128, 104, 96][index]} />
                            </div>
                        ))}
                    </div>
                    <div className="transfers-group" aria-hidden="true">
                        <h3>
                            <SkeletonBar width={150} />
                        </h3>
                        <table className="transfers-rows">
                            <SkeletonRows columns={COLUMNS} rows={4} />
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}
