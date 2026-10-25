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

import { PlacementTableHead } from './placement-table-view';
import { t } from '../../i18n/index';

/** How wide each placeholder department name is, as a share of its cell. */
const NAME_WIDTHS = [0, 1, 2, 3, 4, 5, 6, 7].map(index => 25 + ((index * 17) % 35));

/** The placement table while the departments load: its real header over rows shaped like department rows. */
export function PlacementSkeletonView() {
    return (
        <>
            <p className="cs-sr" role="status">
                {t('Loading categories…')}
            </p>
            <div className="cs-table" role="table" aria-label={t('Where your products go')} aria-busy="true">
                <PlacementTableHead />
                {NAME_WIDTHS.map((width, index) => (
                    <div key={index} className="cs-tr" aria-hidden="true">
                        <span />
                        <span className="cs-what" role="cell">
                            <span className="cs-shimmer cs-shimmer--icon" />
                            <span className="cs-shimmer" style={{ width: `${width}%` }} />
                        </span>
                        <span className="cs-to">→</span>
                        <span role="cell">
                            <span className="cs-shimmer cs-shimmer--select" />
                        </span>
                    </div>
                ))}
            </div>
        </>
    );
}
