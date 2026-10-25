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

import { LoadingStatus, SkeletonBar } from '../../shared/skeleton';
import { t } from '../../i18n/index';

/** The four tiles under the sales card. */
const TILE_COUNT = 4;

/**
 * Home while the store's status loads, in the board's own layout: the store's name and health, the month, the sales card
 * and its chart, then the tiles.
 *
 * @returns The board's skeleton, and a status line for screen readers.
 */
export function HomeSkeletonView() {
    return (
        <>
            <LoadingStatus label={t('Loading your store…')} />
            <div className="content-wrapper hd-skeleton" aria-busy="true">
                <div className="hd-head" aria-hidden="true">
                    <div>
                        <SkeletonBar width={220} height={22} />
                        <SkeletonBar width={280} />
                    </div>
                    <SkeletonBar width={180} height={30} />
                </div>
                <div className="hd-top is-solo" aria-hidden="true">
                    <div className="hd-card hd-sales">
                        <div className="hd-card__head">
                            <div>
                                <SkeletonBar width={160} height={28} />
                                <SkeletonBar width={260} />
                            </div>
                        </div>
                        <div className="hd-sales__body">
                            <SkeletonBar className="hd-skeleton-chart" />
                        </div>
                    </div>
                </div>
                <div className="hd-tiles" aria-hidden="true">
                    {Array.from({ length: TILE_COUNT }, (_, index) => (
                        <div key={index} className="hd-card hd-tile">
                            <SkeletonBar width={100} />
                            <SkeletonBar width={80} height={30} />
                            <SkeletonBar width={130} />
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
