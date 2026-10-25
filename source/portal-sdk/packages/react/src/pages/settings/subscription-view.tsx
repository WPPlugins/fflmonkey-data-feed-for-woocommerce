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

import { AccountHeaderView } from './account-header-view';
import { SubscriptionSkeletonView } from './subscription-skeleton-view';
import type { SubscriptionState } from './use-subscription';

type SubscriptionViewProps = {
    state: SubscriptionState;
    /** Whether This store shows on the page; without it, the plan's facts say the store is connected. */
    isStoreShown: boolean;
};

/**
 * The plan at the top of the page, in its loading, failed and loaded states.
 *
 * @param props The plan's state, and whether This store shows.
 * @returns The plan.
 */
export function SubscriptionView({ state, isStoreShown }: SubscriptionViewProps) {
    if (state.status === 'loading') {
        return <SubscriptionSkeletonView />;
    }

    if (state.status === 'error') {
        return (
            <div className="account-plan">
                <div className="notice notice-error">
                    <p>
                        {t('Could not load your subscription. Your store is unaffected: this panel reads billing state and changes nothing on its own.')}
                    </p>
                </div>
            </div>
        );
    }

    return <AccountHeaderView state={state} isStoreShown={isStoreShown} />;
}
