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

import type { OrderPlace } from '../../../../core/src/index';
import { t, tn } from '../../i18n/index';

import type { OpenTransfer, TransferParty } from './api';

/** A status pill's colour. */
export type TransferTone = 'ok' | 'wait' | 'bad' | 'done' | 'neutral';

/** What a row's button says, and whether it is the main thing to do. */
export type NextStep = { label: string; isPrimary: boolean };

/** The parties in the order the tab lists them. */
export const PARTIES: readonly TransferParty[] = ['merchant', 'dealer', 'buyer', 'atf'];

/** Two days and over, a wait is late. */
const LATE_DAYS = 2;

const DAY_MS = 86_400_000;

/**
 * A party's heading.
 *
 * @param party Who the transfers wait on.
 * @returns "Waiting on you", "Waiting on the dealer" and so on.
 */
export function partyTitle(party: TransferParty): string {
    switch (party) {
        case 'merchant':
            return t('Waiting on you');
        case 'dealer':
            return t('Waiting on the dealer');
        case 'buyer':
            return t('Waiting on the buyer');
        default:
            return t('Waiting on ATF');
    }
}

/**
 * The small line under a party's count, saying when that wait happens.
 *
 * @param party Who the transfers wait on.
 * @returns "NFA items: Form 3 or Form 4" under ATF, null under the others.
 */
export function partyHint(party: TransferParty): string | null {
    return party === 'atf' ? t('NFA items: Form 3 or Form 4') : null;
}

/**
 * A status in words, as the order's FFL transfer box says it.
 *
 * @param status The plugin's status word.
 * @returns The label.
 */
export function statusLabel(status: string): string {
    const labels: Record<string, () => string> = {
        needs_dealer: () => t('Needs a dealer'),
        licence_uploaded: () => t('Licence uploaded'),
        licence_unusable: () => t('Licence cannot be used'),
        needs_email: () => t('Needs dealer email'),
        needs_request: () => t('Request not sent'),
        waiting_dealer: () => t('Waiting for dealer'),
        declined: () => t('Dealer declined'),
        check_licence: () => t('Check licence'),
        form3_pending: () => t('Form 3 pending'),
        ready_to_ship: () => t('Ready to ship'),
        pickup_form4: () => t('Form 4 pending'),
        pickup_waiting: () => t('Collect at store'),
        pickup_ready: () => t('Ready to collect'),
    };

    return labels[status]?.() ?? status.replace(/_/g, ' ');
}

/**
 * A status's pill colour, as in the order's FFL transfer box.
 *
 * @param status The plugin's status word.
 * @returns The tone.
 */
export function statusTone(status: string): TransferTone {
    const tones: Record<string, TransferTone> = {
        needs_dealer: 'bad',
        needs_email: 'bad',
        licence_uploaded: 'wait',
        licence_unusable: 'bad',
        declined: 'bad',
        needs_request: 'wait',
        waiting_dealer: 'wait',
        check_licence: 'wait',
        form3_pending: 'wait',
        pickup_form4: 'wait',
        ready_to_ship: 'ok',
        pickup_waiting: 'ok',
        pickup_ready: 'ok',
    };

    return tones[status] ?? 'neutral';
}

/**
 * Why the transfer stands where it does, in a line.
 *
 * @param transfer The transfer.
 * @returns The line.
 */
export function whyLine(transfer: OpenTransfer): string {
    const lines: Record<string, () => string> = {
        ready_to_ship: () => t('Dealer accepted, licence checked'),
        needs_email: () => t('No email on record for this dealer'),
        needs_request: () => t('The request to the dealer has not gone out'),
        check_licence: () => t('Dealer accepted, check their licence'),
        pickup_waiting: () => t('Collect at your store'),
        waiting_dealer: () => (transfer.is_request_opened ? t('Request opened, no answer yet') : t('Request sent, no answer yet')),
        needs_dealer: () => t('Buyer chose to pick after checkout'),
        licence_uploaded: () => t('The buyer uploaded their dealer’s licence'),
        licence_unusable: () => t('The licence the buyer uploaded cannot be used'),
        declined: () => t('Dealer declined, buyer is choosing again'),
        pickup_ready: () => t('Ready to collect, waiting for the buyer'),
        form3_pending: () => t('eForm 3 filed, waiting for ATF'),
        pickup_form4: () => t('Form 4 filed, waiting for ATF'),
    };

    return lines[transfer.status]?.() ?? '';
}

/**
 * What the row's button does in the order.
 *
 * @param status The plugin's status word.
 * @returns The label, and whether it is the main thing to do.
 */
export function nextStep(status: string): NextStep {
    const steps: Record<string, () => NextStep> = {
        ready_to_ship: () => ({ label: t('Mark as shipped'), isPrimary: true }),
        needs_email: () => ({ label: t('Add their email'), isPrimary: true }),
        needs_request: () => ({ label: t('Send the request'), isPrimary: true }),
        check_licence: () => ({ label: t('Check the licence'), isPrimary: true }),
        licence_uploaded: () => ({ label: t('Record the dealer'), isPrimary: true }),
        pickup_waiting: () => ({ label: t('Tell the buyer'), isPrimary: true }),
        form3_pending: () => ({ label: t('Record approval'), isPrimary: false }),
        pickup_form4: () => ({ label: t('Record approval'), isPrimary: false }),
        needs_dealer: () => ({ label: t('Choose for them'), isPrimary: false }),
        licence_unusable: () => ({ label: t('Choose for them'), isPrimary: false }),
        declined: () => ({ label: t('Choose for them'), isPrimary: false }),
        waiting_dealer: () => ({ label: t('Resend'), isPrimary: false }),
        pickup_ready: () => ({ label: t('Record collection'), isPrimary: false }),
    };

    return steps[status]?.() ?? { label: t('Open the order'), isPrimary: false };
}

/**
 * Where the row's button opens the order: at the dealer's email field when the step is adding it, else at the FFL transfer box.
 *
 * @param status The plugin's status word.
 * @returns The place on the order's page.
 */
export function orderPlace(status: string): OrderPlace {
    return status === 'needs_email' ? 'dealer_email' : 'transfer';
}

/**
 * How long a transfer has waited, in whole days.
 *
 * @param waitingSince When it last moved on.
 * @param now The time now, in milliseconds.
 * @returns The days, 0 for under a day or an unknown time.
 */
export function waitedDays(waitingSince: string | null, now: number): number {
    const since = waitingSince === null ? Number.NaN : Date.parse(waitingSince);

    return Number.isNaN(since) ? 0 : Math.max(0, Math.floor((now - since) / DAY_MS));
}

/**
 * How long a transfer has waited, in words.
 *
 * @param days Whole days.
 * @returns "today", or "1 day", "3 days".
 */
export function waitedText(days: number): string {
    return days === 0 ? t('today') : tn('{count} day', '{count} days', days);
}

/**
 * Whether a wait has gone on long enough to stand out.
 *
 * @param days Whole days.
 * @returns True from two days.
 */
export function isLate(days: number): boolean {
    return days >= LATE_DAYS;
}

/**
 * Whether a transfer matches what the merchant typed: its order number, the buyer or the dealer.
 *
 * @param transfer The transfer.
 * @param query The search, trimmed.
 * @returns True when the query is empty or any of the three contains it.
 */
export function matchesSearch(transfer: OpenTransfer, query: string): boolean {
    if (query === '') return true;

    const needle = query.toLowerCase().replace(/^#/, '');

    return [transfer.order_number, transfer.buyer_name, transfer.dealer_name].some(value => (value ?? '').toLowerCase().includes(needle));
}

/**
 * The line under the list: what shipped this month.
 *
 * @param shipped How many shipped since the month began.
 * @param received How many of those the dealer has received.
 * @returns The sentence.
 */
export function shippedLine(shipped: number, received: number): string {
    if (shipped === 0) return t('Nothing shipped this month yet.');
    if (received === shipped) return tn('Shipped this month: {count}, received.', 'Shipped this month: {count}, all received.', shipped);

    return tn('Shipped this month: {count}, {received} received.', 'Shipped this month: {count}, {received} received.', shipped, { received: String(received) });
}
