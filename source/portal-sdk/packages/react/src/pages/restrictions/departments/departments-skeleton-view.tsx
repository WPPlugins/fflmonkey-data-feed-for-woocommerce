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

/** How wide each placeholder department name is, as a share of its space: about as many tiles as the catalog's departments. */
const NAME_WIDTHS = Array.from({ length: 23 }, (_, index) => 40 + ((index * 23) % 40));

/**
 * The department tiles while they load: tiles shaped like the real ones, an icon, a name and a switch each.
 *
 * @returns The placeholder tiles, and a status line for screen readers.
 */
export function DepartmentsSkeletonView() {
    return (
        <div className="dp" aria-busy="true">
            <p className="cs-sr" role="status">
                {t('Loading departments…')}
            </p>
            <div className="dp-tiles" aria-hidden="true">
                {NAME_WIDTHS.map((width, index) => (
                    <div key={index} className="dp-tile">
                        <div className="dp-tile__row">
                            <span className="dp-ico dp-skeleton-ico">
                                <span className="cs-shimmer" />
                            </span>
                            <span className="dp-tile__name">
                                <span className="cs-shimmer" style={{ width: `${width}%` }} />
                            </span>
                            <span className="cs-shimmer dp-skeleton-switch" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
