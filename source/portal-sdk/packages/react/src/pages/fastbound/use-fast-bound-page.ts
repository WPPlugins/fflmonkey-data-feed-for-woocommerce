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

import { useId } from 'react';

import { useFastBoundBilling, type FastBoundBillingReady } from '../settings/use-fastbound-billing';
import { loadFailureMessage } from './fastbound-errors';
import { useFastBound, type FastBoundState } from './use-fast-bound';
import { useScreenLink, type ScreenLink } from './use-screen-link';

/** The ids tying the introduction's sections to their headings. */
export type IntroductionIdentifiers = { steps: string; needs: string; questions: string };

/** The page: loading, failed with a sentence, or the connection, the add-on's subscription and what the page links to. */
export type FastBoundPageState =
    | { status: 'loading' }
    | { status: 'failed'; message: string }
    | {
          status: 'ready';
          fastBound: FastBoundState;
          subscription: FastBoundBillingReady;
          manageLink: ScreenLink;
          introductionIds: IntroductionIdentifiers;
      };

/**
 * The page's state: the connection and the add-on's subscription, each read once the page opens, the way to the
 * add-on's billing in Settings, and the introduction's ids.
 *
 * @returns The state to draw.
 */
export function useFastBoundPage(): FastBoundPageState {
    const fastBound = useFastBound();
    const subscription = useFastBoundBilling();
    const manageLink = useScreenLink('data-feed.settings', 'section=fastbound');
    const introductionIds: IntroductionIdentifiers = { steps: useId(), needs: useId(), questions: useId() };

    if (subscription.status === 'error') return { status: 'failed', message: loadFailureMessage(subscription.error) };
    if (fastBound.isError) return { status: 'failed', message: loadFailureMessage(undefined) };
    if (subscription.status === 'loading' || !fastBound.data) return { status: 'loading' };

    return { status: 'ready', fastBound, subscription, manageLink, introductionIds };
}
