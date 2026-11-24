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

import { FastBoundFailedView, FastBoundPageView } from './fastbound-page-view';
import { FastBoundSkeletonView } from './fastbound-skeleton-view';
import { useFastBoundPage } from './use-fast-bound-page';

/**
 * FastBound: the website's bound book keeping its in-house firearms' stock, sold as an add-on and connected and managed
 * on a page of its own.
 *
 * @returns The page in whichever state the add-on and the connection are in.
 */
export function FastBound() {
    const page = useFastBoundPage();

    if (page.status === 'failed') {
        return <FastBoundFailedView message={page.message} />;
    }

    if (page.status === 'loading') {
        return <FastBoundSkeletonView />;
    }

    return (
        <FastBoundPageView
            fastBound={page.fastBound}
            subscription={page.subscription}
            manageLink={page.manageLink}
            introductionIds={page.introductionIds}
        />
    );
}
