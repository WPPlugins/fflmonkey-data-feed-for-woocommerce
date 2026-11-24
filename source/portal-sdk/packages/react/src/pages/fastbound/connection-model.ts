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

import type { FastBoundCheck, FastBoundConnection, FastBoundUser, SaveFastBoundBody } from './fastbound';
import { checkFastBoundBody, choicesBody, relativeTime, userLabel, type ChoicesFormValues } from './fastbound-model';
import type { SubscriptionKind } from '../settings/fastbound-billing-model';
import { isPaymentOwed } from '../settings/fastbound-plan-model';
import { t, tn } from '../../i18n/index';

/** What is listed, as its switches hold it. */
export type ListingValues = Pick<ChoicesFormValues, 'acquireTypes' | 'locations' | 'includeUsed'>;

/**
 * The account's row: its name in FastBound and its number.
 *
 * @param connection The connection.
 * @returns "Hyalite Armory, account 52817", or the number alone when FastBound gave no name.
 */
export function accountLabel(connection: FastBoundConnection): string {
    return connection.account_name
        ? t('{name}, account {number}', { name: connection.account_name, number: connection.account_number })
        : connection.account_number;
}

/**
 * The FastBound user live updates are set up under, as the account's list names them.
 *
 * @param connection The connection.
 * @param users The account's users, when the page has read them.
 * @returns "Jane Smith (jane@smithguns.com)", the email alone when the list does not name them, or null with no user.
 */
export function chosenUserLabel(connection: FastBoundConnection, users: FastBoundUser[] | null): string | null {
    const email = connection.audit_user_email;

    if (!email) return null;

    const user = users?.find(candidate => candidate.email.toLowerCase() === email.toLowerCase());

    return user ? userLabel(user) : email;
}

/**
 * Whether Home's green strip says how the last read went: only while the connection works and nothing was held back.
 *
 * @param connection The connection.
 * @returns True with nothing for the merchant to fix in FastBound.
 */
export function isReadStripShown(connection: FastBoundConnection): boolean {
    return connection.status === 'active' && connection.summary?.large_drop_held !== true;
}

/**
 * The strip's first words: nothing needs the merchant, or only that it is connected while a payment is owed or before
 * the first read.
 *
 * @param kind The page's state for the subscription.
 * @param connection The connection.
 * @returns "Nothing needs you." or "Connected.".
 */
export function readVerdict(kind: SubscriptionKind, connection: FastBoundConnection): string {
    return isPaymentOwed(kind) || !connection.last_success_at ? t('Connected.') : t('Nothing needs you.');
}

/**
 * When FastBound was last read, and how many firearms that read counted.
 *
 * @param connection The connection.
 * @param now This browser's clock, in milliseconds.
 * @returns The sentence.
 */
export function readLine(connection: FastBoundConnection, now: number): string {
    if (!connection.last_success_at) return t('The first read has not finished yet.');

    return tn('The last read, {when}, counted {count} firearm in FastBound.', 'The last read, {when}, counted {count} firearms in FastBound.', connection.summary?.counted_items ?? 0, {
        when: relativeTime(connection.last_success_at, now),
    });
}

/**
 * What is listed as the connection stores it, on the switches the account offers.
 *
 * @param starting Where the switches start, from the account's lists and the connection.
 * @returns The listing's values.
 */
export function listingOf(starting: ChoicesFormValues): ListingValues {
    return { acquireTypes: starting.acquireTypes, locations: starting.locations, includeUsed: starting.includeUsed };
}

/**
 * Whether the switches say something other than what is stored.
 *
 * @param stored What is listed now.
 * @param shown What the switches say.
 * @returns True once a switch has moved away from what is stored.
 */
export function isListingChanged(stored: ListingValues, shown: ListingValues): boolean {
    return (
        stored.includeUsed !== shown.includeUsed ||
        stored.acquireTypes.join('\n') !== shown.acquireTypes.join('\n') ||
        stored.locations.join('\n') !== shown.locations.join('\n')
    );
}

/**
 * What saving the listing sends: the stored account and key, the switches, and the user left as stored.
 *
 * @param connection The connection.
 * @param found The account's lists.
 * @param values What the switches say.
 * @returns The request body.
 */
export function listingSaveBody(connection: FastBoundConnection, found: FastBoundCheck, values: ListingValues): SaveFastBoundBody {
    return { account_number: connection.account_number, ...choicesBody(found, { ...values, user: '' }) };
}

/**
 * What Edit's Save sends: the account number, a new key only when one was typed, the used switch as stored, and the user
 * when the account's users are on the form.
 *
 * @param connection The connection being edited.
 * @param accountNumber The account number as typed.
 * @param apiKey The key as typed, empty to keep the stored one.
 * @param user The user chosen, empty when the form offers none.
 * @returns The request body.
 */
export function editSaveBody(connection: FastBoundConnection, accountNumber: string, apiKey: string, user: string): SaveFastBoundBody {
    const body: SaveFastBoundBody = { ...checkFastBoundBody(accountNumber, apiKey), include_used: connection.include_used };

    if (user !== '') body.audit_user_email = user;

    return body;
}

/**
 * Whether Edit's account number names another account than the one stored, whose users the form does not hold.
 *
 * @param connection The connection being edited.
 * @param accountNumber The account number as typed.
 * @returns True when it differs once trimmed.
 */
export function isOtherAccount(connection: FastBoundConnection, accountNumber: string): boolean {
    return accountNumber.trim() !== connection.account_number;
}
