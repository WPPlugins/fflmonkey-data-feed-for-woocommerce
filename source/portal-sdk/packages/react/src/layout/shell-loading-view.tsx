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

import type { ComponentType } from 'react';

import { t } from '../i18n/index';
import { DealerLicencesSkeletonView } from '../pages/ffl-contributions/dealer-licences-skeleton-view';
import { TransfersSkeletonView } from '../pages/ffl-transfers/transfers-skeleton-view';
import { CheckoutAccountSkeletonView } from '../pages/settings/checkout-account-skeleton-view';
import type { LoadingScreen } from './loading-screen';

/** Each screen's skeleton, by the screen. */
const SKELETONS: Record<LoadingScreen, ComponentType> = {
    transfers: TransfersSkeletonView,
    contributions: DealerLicencesSkeletonView,
    'checkout-account': CheckoutAccountSkeletonView,
};

/**
 * What the shell shows while the licence loads: the open screen in grey, or a loading line for a screen without a skeleton.
 *
 * @param props The open screen, or null.
 * @returns The stand-in.
 */
export function ShellLoadingView({ screen }: { screen: LoadingScreen | null }) {
    if (screen === null) {
        return (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--ffl-dim)' }}>
                {t('Loading…')}
            </div>
        );
    }

    const Skeleton = SKELETONS[screen];

    return (
        <div className="tab-content">
            <Skeleton />
        </div>
    );
}
