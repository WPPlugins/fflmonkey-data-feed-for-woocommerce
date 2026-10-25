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

import { useGetCategoryMappingsQuery, type CategoryMappingsResponse } from './api';
import { LoadingView } from './loading-view';
import { SetupTabView } from './setup-tab-view';
import { useSetupTab } from './use-setup-tab';
import { t } from '../../i18n/index';

/** How the store's categories are set up: its saved placements to change, or the short form and a new proposal. */
export function CategoryMappings() {
    const { data, isLoading, isError } = useGetCategoryMappingsQuery();

    if (isLoading) return <LoadingView />;

    if (isError || !data) {
        return (
            <div className="content-wrapper">
                <div className="notice notice-error">
                    <p>{t('Could not load the category tree. Reload the page to try again.')}</p>
                </div>
            </div>
        );
    }

    return <Mapping key={data.version} data={data} />;
}

/** The screen once its data is loaded: its state joined to its markup. */
function Mapping({ data }: { data: CategoryMappingsResponse }) {
    const tab = useSetupTab(data);

    return (
        <SetupTabView
            data={data}
            setup={tab.setup}
            platform={tab.platform}
            head={tab.head}
            savedLines={tab.savedLines}
            distributorsLink={tab.distributorsLink}
        />
    );
}
