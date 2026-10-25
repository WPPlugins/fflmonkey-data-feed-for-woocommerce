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
import { LoadingStatus, SkeletonBar } from '../../shared/skeleton';

/** How many facts the header's row holds while it loads: the plan, the price and the next charge. */
const FACT_COUNT = 3;

/**
 * The plan's header while billing loads: the product and its status, the buttons, and the facts under them, as grey bars
 * under the real kicker.
 *
 * @returns The header's skeleton, and a status line for screen readers.
 */
export function SubscriptionSkeletonView() {
    return (
        <div className="account-plan">
            <LoadingStatus label={t('Loading subscription…')} />
            <div className="account-skeleton" aria-busy="true">
                <div className="account-head">
                    <div>
                        <p className="account-kicker">{t('Subscription')}</p>
                        <div className="account-title" aria-hidden="true">
                            <SkeletonBar width={200} height={31} />
                            <SkeletonBar width={72} height={22} />
                        </div>
                    </div>
                    <div className="account-head__actions" aria-hidden="true">
                        <SkeletonBar width={210} height={30} />
                        <SkeletonBar width={130} height={30} />
                    </div>
                </div>
                <div className="account-facts" aria-hidden="true">
                    {Array.from({ length: FACT_COUNT }, (_, factIndex) => (
                        <div key={factIndex}>
                            <SkeletonBar width={80} />
                            <SkeletonBar width={120} height={19} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
