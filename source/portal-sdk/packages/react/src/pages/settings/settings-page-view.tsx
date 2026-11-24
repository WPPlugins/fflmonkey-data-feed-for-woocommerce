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

import { t } from '../../i18n/index';

import { ChangeConnection } from './change-connection';
import { FastBoundBilling } from './fastbound-billing';
import { HealthSharing } from './health-sharing';
import { LeaveBoxView, PlanRowView } from './leave-box-view';
import { StoreCard } from './store-card';
import { SubscriptionView } from './subscription-view';
import type { useStoreSettings } from './use-store-settings';

type SettingsPageViewProps = ReturnType<typeof useStoreSettings>;

/**
 * Settings on one page: the plan under the title, the FastBound add-on's while the website has one, then This store
 * with the website health box under it where the host has one, then cancelling and the connection in one box.
 *
 * @param props The parts' anchors, the plan's state, the connection's door, and the box's title and plan row.
 * @returns The page; each part loads on its own.
 */
export function SettingsPageView({ anchors, subscription, door, planRow, heading }: SettingsPageViewProps) {
    return (
        <div className="content-wrapper account-page">
            <div ref={anchors.plan} className="account-part">
                <div className="content-header">
                    <h3>{t('Settings')}</h3>
                </div>
                <SubscriptionView state={subscription} isStoreShown />
            </div>
            <FastBoundBilling isLanding={anchors.isFastBoundLanding} />
            <div ref={anchors.store} className="account-part">
                <StoreCard />
                <HealthSharing />
            </div>
            <div ref={anchors.connection} className="account-part">
                <LeaveBoxView heading={heading} planRow={<PlanRowView state={subscription} kind={planRow} />}>
                    {door.isOffered && <ChangeConnection door={door} />}
                </LeaveBoxView>
            </div>
        </div>
    );
}
