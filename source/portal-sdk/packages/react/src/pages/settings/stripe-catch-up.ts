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

/** Billing states where the merchant may have paid, or fixed a card, in Stripe's tab and no webhook has said so yet. */
const WAITS_ON_STRIPE = new Set(['incomplete', 'past_due', 'unpaid', 'paused', 'canceled', 'incomplete_expired']);

/** A checkout started and not yet paid: worth asking about at once, and again while the merchant stays on the screen. */
const CHECKOUT_RUNNING = new Set(['incomplete']);

/** How often to ask while a checkout runs. */
export const POLL_MS = 20_000;

/** For how long after the screen opened to keep asking while a checkout runs. */
export const POLL_FOR_MS = 10 * 60_000;

/** The least time between two asks of one kind, well inside the refresh route's six a minute. */
export const MIN_GAP_MS = 15_000;

/** What the screen does to catch up: ask Stripe through the server, or read billing again. */
export type CatchUpKind = 'ask_stripe' | 'reload';

/** When the screen catches up by itself. */
export type CatchUp = {
    /** What to do when the merchant comes back to this tab. */
    onReturn: CatchUpKind;
    /** Ask Stripe at once, then every POLL_MS while the tab is visible, for POLL_FOR_MS. */
    poll: boolean;
};

/**
 * How the screen catches up with Stripe by itself, for a billing status.
 *
 * @param status The Stripe billing status, or null with no subscription.
 * @returns Ask Stripe while the plan waits on it; otherwise read billing again, which shows what a webhook brought.
 */
export function stripeCatchUp(status: string | null): CatchUp {
    if (status === null || !WAITS_ON_STRIPE.has(status)) return { onReturn: 'reload', poll: false };

    return { onReturn: 'ask_stripe', poll: CHECKOUT_RUNNING.has(status) };
}
