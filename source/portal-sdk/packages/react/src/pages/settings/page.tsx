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

import { useOwnWebsite } from '../license/use-own-website';
import { PlanCard } from './plan-card';
import { SettingsPageView } from './settings-page-view';
import { useStoreSettings } from './use-store-settings';

/**
 * Settings (route `data-feed.settings`), one page: the plan, then This store (updates and the import), then cancelling
 * and the connection. An address naming a part (`?section=plan`, `updates`, `products` or `connection`) opens scrolled to
 * it. For a store's own website, the plan alone.
 *
 * @returns The screen; each part loads on its own.
 */
export function Settings() {
    const isOwnWebsite = useOwnWebsite();

    if (isOwnWebsite) {
        return (
            <div className="content-wrapper sp">
                <div className="sp-grid">
                    <PlanCard />
                </div>
            </div>
        );
    }

    return <StoreSettings />;
}

/**
 * Settings for a store's plugin.
 *
 * @returns The page.
 */
function StoreSettings() {
    const page = useStoreSettings();

    return <SettingsPageView {...page} />;
}
