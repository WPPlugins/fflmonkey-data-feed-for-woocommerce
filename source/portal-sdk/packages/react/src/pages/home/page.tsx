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

import { HomeSkeletonView } from './home-skeleton-view';
import { HomeView } from './home-view';
import { useHome } from './use-home';
import { t } from '../../i18n/index';

/** The plugin's home: a setup checklist while setup is incomplete, then a status board. */
export function Home() {
    const home = useHome();

    if (home.isLoading) {
        return <HomeSkeletonView />;
    }

    if (home.isError || !home.data || !home.figures || !home.importing) {
        return (
            <div className="content-wrapper">
                <div className="content-header">
                    <h3>{t('Something went wrong')}</h3>
                </div>
                <p className="content-description">
                    {t('We could not load your status. Your store keeps syncing either way: this page is a read, not a switch.')}
                </p>
            </div>
        );
    }

    return (
        <HomeView
            data={home.data}
            figures={home.figures}
            importing={home.importing}
            productsLink={home.productsLink}
            slowNote={home.slowNote}
            readyList={home.readyList}
            month={home.month}
            currentMonth={home.currentMonth}
            sales={home.sales}
            onMonthChange={home.setMonth}
            isOwnWebsite={home.isOwnWebsite}
        />
    );
}
