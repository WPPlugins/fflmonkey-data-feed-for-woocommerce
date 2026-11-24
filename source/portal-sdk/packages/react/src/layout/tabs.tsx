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

import type { PortalExtraTab } from '../../../core/src/index';
import { t } from '../i18n/index';
import { routeIdForPath } from '../lib/tab-sync';
import type { PortalLicense } from '../pages/license/api';
import { withExtraTabs } from './extra-tabs';
import { tabsFor } from './tab-definitions';
import { TabLink } from './tab-link';

type TabsProps = {
    product: PortalLicense['product'];
    /** A store's own website, which has no Categories mapping tab. */
    isOwnWebsite: boolean;
    /** Starts the tour from here, on a host with no link of its own beside its Support. */
    onStartTour?: () => void;
    /** The host's extra tabs this licence shows. */
    extraTabs?: readonly PortalExtraTab[];
};

/** The nav tab bar for the licence's product and the host's extra tabs, with the host's `tab-end` slot at its right end (Magento's Support). */
export function Tabs({ product, isOwnWebsite, onStartTour, extraTabs = [] }: TabsProps) {
    return (
        <div className="nav-tab-wrapper">
            {withExtraTabs(tabsFor(product, isOwnWebsite), extraTabs).map(tab => (
                <TabLink key={tab.to} to={tab.to} end={tab.end} tourKey={routeIdForPath(tab.to)}>
                    {t(tab.label)}
                </TabLink>
            ))}
            <span className="nav-tab-end">
                {onStartTour && <button type="button" className="nav-tab-tour" onClick={onStartTour}>{t('Take the tour')}</button>}
                <slot name="tab-end" />
            </span>
        </div>
    );
}
