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
import { LoadingStatus, SkeletonBar } from '../../../shared/skeleton';
import { BackLink } from './back-link';

/**
 * The product page while the product loads, in its own two columns: the photograph's square on the left; the path, the
 * title, the identifiers, the price's explanation and the sources on the right. The way back works meanwhile.
 *
 * @returns The page's skeleton.
 */
export function ProductDetailSkeletonView() {
    return (
        <div className="content-wrapper pf-detail-page">
            <BackLink />
            <LoadingStatus label={t('Loading the product…')} />
            <div className="pf-detail-columns pf-detail-skeleton" aria-busy="true">
                <div className="pf-detail-side" aria-hidden="true">
                    <div className="pf-detail-hero">
                        <SkeletonBar className="pf-skeleton-photo" />
                    </div>
                </div>
                <div className="pf-detail-main" aria-hidden="true">
                    <SkeletonBar width={240} />
                    <SkeletonBar width="70%" height={28} />
                    <SkeletonBar width={320} height={24} />
                    <SkeletonBar className="pf-skeleton-block" height={150} />
                    <SkeletonBar className="pf-skeleton-block" height={130} />
                </div>
            </div>
        </div>
    );
}
