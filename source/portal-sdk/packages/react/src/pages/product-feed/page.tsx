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

import { ProductFeedView } from './components/product-feed-view';
import { useProductFeedPage } from './hooks/use-product-feed-page';
import { DistributorGateView } from '../../shared/distributor-gate-view';
import { gateWords } from '../../shared/distributor-gate-words';
import { useDistributorGate } from '../../shared/use-distributor-gate';

/**
 * /data-feed/product-feed: the merchant's catalog browser, one row per product, with its filters, sort and page in the URL.
 *
 * @returns The page.
 */
export function ProductFeed() {
    const page = useProductFeedPage();
    const gate = useDistributorGate();

    if (gate.isGated) {
        return <DistributorGateView {...gateWords('feed', 0)} shape="rows" distributorsLink={gate.distributorsLink} />;
    }

    return <ProductFeedView page={page} />;
}
