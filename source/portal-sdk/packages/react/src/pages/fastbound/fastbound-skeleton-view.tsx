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

/**
 * The page while FastBound loads: a line and a panel's lines in grey.
 *
 * @returns The page's skeleton.
 */
export function FastBoundSkeletonView() {
    return (
        <div className="content-wrapper">
            <LoadingStatus label={t('Loading FastBound…')} />
            <div aria-busy="true" style={{ display: 'grid', gap: 12, maxWidth: 520, marginTop: 16 }}>
                <div aria-hidden="true" style={{ display: 'grid', gap: 12 }}>
                    <SkeletonBar width={180} height={18} />
                    <SkeletonBar width="90%" />
                    <SkeletonBar width="70%" />
                    <SkeletonBar width={220} height={30} />
                </div>
            </div>
        </div>
    );
}
