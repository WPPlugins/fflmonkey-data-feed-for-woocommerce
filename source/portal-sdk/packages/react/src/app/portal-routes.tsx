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

import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import type { PortalExtraTab, PortalHost } from '../../../core/src/index';
import { ElementTab } from '../layout/element-tab';
import { pathForRouteId } from '../lib/tab-sync';
import { ApiKeysMoved } from '../pages/api-keys/api-keys-moved';
import { CategoryMappings } from '../pages/category-mappings/page';
import { Distributors } from '../pages/distributors/page';
import { FflContributions } from '../pages/ffl-contributions/page';
import { FflTransfers } from '../pages/ffl-transfers/page';
import { InventorySkeletonView } from '../pages/inventory/inventory-skeleton-view';
import { PricingRuleEditor } from '../pages/pricing-rules/editor-page';
import { PricingRules } from '../pages/pricing-rules/page';
import { ProductDetail } from '../pages/product-feed/detail-page';
import { ProductFeed } from '../pages/product-feed/page';
import { Restrictions } from '../pages/restrictions/page';
import { Settings } from '../pages/settings/page';
import { WidgetSettings } from '../pages/settings/widget-settings-page';
import { Support } from '../pages/support/page';
import { SupportInAccount } from '../pages/support/support-in-account';
import { IndexScreen } from './index-screen';
import { ProductFallback } from './product-fallback';
import { ShellFor } from './shell-for';

/** Inventory is a lazy chunk, downloaded when its screen opens; its skeleton shows meanwhile. */
const Inventory = lazy(() => import('../pages/inventory/page').then(inventoryModule => ({ default: inventoryModule.Inventory })));

type PortalRoutesProps = {
    platform: PortalHost['platform'];
    hasTabs: boolean;
    /** The host's extra tabs, each a route showing its element. */
    extraTabs?: readonly PortalExtraTab[];
};

/** The route table: every screen under the platform's shell, the index and `dashboard` on the index screen, Support under each product's path (in the FFL Monkey account, a link to its own Support page), the host's extra tabs, and a product-aware catch-all. */
export function PortalRoutes({ platform, hasTabs, extraTabs = [] }: PortalRoutesProps) {
    const support = platform === 'custom' ? <SupportInAccount /> : <Support />;

    return (
        <Routes>
            <Route element={<ShellFor platform={platform} hasTabs={hasTabs} />}>
                <Route index element={<IndexScreen />} />
                <Route path="dashboard" element={<IndexScreen />} />

                <Route path="data-feed/distributors" element={<Distributors />} />
                <Route path="data-feed/product-feed" element={<ProductFeed />} />
                <Route path="data-feed/product-feed/:id" element={<ProductDetail />} />
                <Route path="data-feed/pricing-rules" element={<PricingRules />} />
                <Route path="data-feed/pricing-rules/new" element={<PricingRuleEditor />} />
                <Route path="data-feed/pricing-rules/:id" element={<PricingRuleEditor />} />
                <Route path="data-feed/restrictions" element={<Restrictions />} />
                <Route path="data-feed/restrictions/new" element={<Restrictions isCreating />} />
                <Route path="data-feed/restrictions/:id" element={<Restrictions />} />
                <Route
                    path="data-feed/in-house-inventory"
                    element={
                        <Suspense fallback={<InventorySkeletonView />}>
                            <Inventory />
                        </Suspense>
                    }
                />
                <Route path="data-feed/api-keys" element={<ApiKeysMoved />} />
                <Route path="data-feed/api-keys/new" element={<ApiKeysMoved />} />
                <Route path="data-feed/category-mappings" element={<CategoryMappings />} />
                <Route path="data-feed/settings" element={<Settings />} />
                <Route path="data-feed/support/:code?" element={support} />

                <Route path="ffl-checkout/settings" element={<WidgetSettings />} />
                <Route path="ffl-checkout/transfers" element={<FflTransfers />} />
                <Route path="ffl-checkout/contributions" element={<FflContributions />} />
                <Route path="ffl-checkout/api-keys" element={<ApiKeysMoved />} />
                <Route path="ffl-checkout/api-keys/new" element={<ApiKeysMoved />} />
                <Route path="ffl-checkout/support/:code?" element={support} />

                {extraTabs.map(tab => {
                    const path = pathForRouteId(tab.id);

                    return path === null ? null : <Route key={tab.id} path={path.slice(1)} element={<ElementTab tab={tab} />} />;
                })}

                <Route path="*" element={<ProductFallback />} />
            </Route>
        </Routes>
    );
}
