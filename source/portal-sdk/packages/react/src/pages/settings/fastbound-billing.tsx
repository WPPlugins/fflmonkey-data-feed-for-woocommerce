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

import { FastBoundBillingView } from './fastbound-billing-view';
import { useFastBoundBillingSection } from './use-fastbound-billing-section';

/**
 * Settings' part for the website's FastBound add-on, under Data Feed's own plan: shown while the add-on runs, is set to
 * end, is owed or is free, whether or not the add-on's plugin is installed, so it can always be canceled here. Nothing
 * before subscribing, once it ended, or where FastBound is not offered.
 *
 * @param props Whether the address names this part.
 * @returns The part, or nothing.
 */
export function FastBoundBilling({ isLanding }: { isLanding: boolean }) {
    const section = useFastBoundBillingSection(isLanding);

    if (!section.isShown || section.billing.status !== 'ready') return null;

    return <FastBoundBillingView state={section.billing} partRef={section.partRef} isLit={section.isLit} />;
}
