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

import { useEffect, useRef, useState } from 'react';

import { isOffered } from './fastbound-plan-model';
import { useFastBoundBilling } from './use-fastbound-billing';

/**
 * Settings' FastBound part: the add-on as the backend has it, shown only while there is a subscription to show, and,
 * when the address names it, scrolled into view and lit once it has loaded.
 *
 * @param isLanding Whether the address names FastBound's part (`?section=fastbound`).
 * @returns The add-on's state, whether the part shows, its ref, and whether it is lit.
 */
export function useFastBoundBillingSection(isLanding: boolean) {
    const billing = useFastBoundBilling();
    const partRef = useRef<HTMLDivElement>(null);
    const hasLanded = useRef(false);
    const [isLit, setIsLit] = useState(false);
    const isShown = billing.status === 'ready' && !isOffered(billing.kind);

    useEffect(() => {
        if (!isLanding) {
            hasLanded.current = false;

            return;
        }

        if (!isShown || hasLanded.current) return;

        hasLanded.current = true;
        partRef.current?.scrollIntoView({ block: 'start' });
        setIsLit(true);
    }, [isLanding, isShown]);

    return { billing, isShown, partRef, isLit };
}
