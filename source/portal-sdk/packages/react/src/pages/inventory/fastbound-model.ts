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

import type {
    CheckFastBoundBody,
    FastBoundCheck,
    FastBoundConnection,
    FastBoundLiveUpdates,
    FastBoundSummary,
    FastBoundUser,
    SaveFastBoundBody,
} from './fastbound';
import { msg, t, tn } from '../../i18n/index';

/** The colour a connection's state is shown in. */
export type Tone = 'ok' | 'bad' | 'warn' | 'none';

/** A connection's status in words, and its tone. */
export type ConnectionStatus = { label: string; tone: Tone };

const STATUS: Record<string, ConnectionStatus> = {
    active: { label: msg('Connected'), tone: 'ok' },
    auth_failed: { label: msg('Needs new credentials'), tone: 'bad' },
    error: { label: msg("Can't reach FastBound"), tone: 'warn' },
};

/**
 * The connection's status in words; a status this copy does not know is shown as stored.
 *
 * @param connection The connection as the backend sent it.
 * @returns The label and the tone to show it in.
 */
export function statusOfConnection(connection: FastBoundConnection): ConnectionStatus {
    const known = STATUS[connection.status];

    return known ? { label: t(known.label), tone: known.tone } : { label: String(connection.status), tone: 'none' };
}

/**
 * The last sync's summary as plain numbers: what was counted, and what was skipped when something was.
 *
 * @param summary What the last successful sync did.
 * @returns One line per number worth saying.
 */
export function summaryLines(summary: FastBoundSummary): string[] {
    const lines = [tn('{count} firearm counted', '{count} firearms counted', summary.counted_items ?? 0)];
    const skipped: Array<[number | undefined, (count: number) => string]> = [
        [summary.skipped_no_upc, count => tn('{count} has no UPC in FastBound', '{count} have no UPC in FastBound', count)],
        [summary.skipped_invalid_upc, count => tn('{count} has a UPC that is not valid', '{count} have a UPC that is not valid', count)],
        [summary.skipped_needs_price, count => tn('{count} needs a price', '{count} need a price', count)],
        [summary.skipped_managed_elsewhere, count => tn('{count} you manage by hand', '{count} you manage by hand', count)],
    ];

    for (const [count, words] of skipped) {
        if (count && count > 0) {
            lines.push(words(count));
        }
    }

    return lines;
}

/**
 * How many rows FastBound keeps: the backend's count when it is a count, else the page's, else unknown.
 *
 * @param connection The connection, or null while not connected.
 * @param pageCount The page's own count of FastBound rows, or null when it holds only some rows.
 * @returns The number of rows, or null when nobody knows.
 */
export function managedCount(connection: FastBoundConnection | null, pageCount: number | null): number | null {
    const fromBackend = connection?.managed_items;

    return typeof fromBackend === 'number' && Number.isInteger(fromBackend) && fromBackend >= 0
        ? fromBackend
        : pageCount;
}

/**
 * Disconnect's warning, with the number of rows when it is known, and that our webhook goes too when there is one.
 *
 * @param managedItems How many rows FastBound keeps, or null when unknown.
 * @param removesWebhook Whether our webhook is in the FastBound account to be removed.
 * @returns The warning the confirmation shows.
 */
export function disconnectWarning(managedItems: number | null, removesWebhook = false): string {
    const lead = t('FastBound stops updating this store.');
    const webhook = removesWebhook ? ` ${t('We also remove our webhook from your FastBound account.')}` : '';

    if (managedItems === null) {
        return `${lead} ${t('The items it manages go to 0 in stock.')}${webhook}`;
    }

    if (managedItems === 0) {
        return `${lead} ${t('It manages no items yet, so no stock changes.')}${webhook}`;
    }

    return `${lead} ${tn('The {count} item it manages goes to 0 in stock.', 'The {count} items it manages go to 0 in stock.', managedItems)}${webhook}`;
}

/**
 * Whether our webhook is, or is about to be, in the FastBound account: on, being set up, or turned off by FastBound (still there).
 *
 * @param connection The connection, or null while not connected.
 * @returns Whether Disconnect removes a webhook; never with a backend from before live updates.
 */
export function removesWebhook(connection: FastBoundConnection | null): boolean {
    const status = connection?.live_updates?.status;

    return status === 'on' || status === 'pending' || status === 'disabled';
}

/**
 * What the merchant does when FastBound would not let us remove our webhook.
 *
 * @param name The webhook's name, which the backend sends with every refusal.
 * @returns Where to delete it by hand, naming it when the name came.
 */
export function deleteWebhookByHand(name: string | null | undefined): string {
    return name
        ? t('Delete the webhook named {name} in FastBound under Settings > Webhooks.', { name })
        : t("Delete FFL Monkey's webhook in FastBound under Settings > Webhooks.");
}

/**
 * Whether FastBound's changes reach the store within a minute, as well as by the scheduled read.
 *
 * @param connection The connection.
 * @returns Whether live updates are on; never with a backend from before them.
 */
export function areLiveUpdatesOn(connection: FastBoundConnection): boolean {
    return connection.live_updates?.status === 'on';
}

/**
 * Whether Turn on can help: FastBound refused the setup, turned our webhook off, or no longer has it.
 *
 * @param liveUpdates Live updates as the backend sent them.
 * @returns Whether to offer Turn on; not for `off`, whose message says what to do instead.
 */
export function canTurnOnLiveUpdates(liveUpdates: FastBoundLiveUpdates): boolean {
    return ['failed', 'disabled', 'missing'].includes(liveUpdates.status);
}

/**
 * What live updates are doing, in a sentence, for any status but `on`; a status this copy does not know is shown as stored.
 *
 * @param liveUpdates Live updates as the backend sent them.
 * @returns "Turning on…", or "Off" and the backend's reason.
 */
export function liveUpdatesSentence(liveUpdates: FastBoundLiveUpdates): string {
    const { status, message } = liveUpdates;

    if (status === 'pending') {
        return t('Turning on…');
    }

    if (!['off', 'failed', 'disabled', 'missing'].includes(status)) {
        return message ? `${String(status)}: ${message}` : `${String(status)}.`;
    }

    return message ? t('Off: {message}', { message }) : t('Off.');
}

/**
 * The acquire types and locations listed, one line each; none when the backend is from before the choices.
 *
 * @param connection The connection.
 * @returns The two lines, or none.
 */
export function listingLines(connection: FastBoundConnection): string[] {
    const { acquire_types: acquireTypes, locations } = connection;

    if (acquireTypes === undefined && locations === undefined) {
        return [];
    }

    return [
        !acquireTypes
            ? t('Acquire types: all')
            : acquireTypes.length === 0
              ? t('Acquire types: none')
              : t('Acquire types: {list}', { list: acquireTypes.join(', ') }),
        !locations
            ? t('Locations: all')
            : locations.length === 0
              ? t('Locations: none')
              : t('Locations: {list}', { list: locations.map(locationLabel).join(', ') }),
    ];
}

/** The value "(No location)" stands for, as the backend reads it. */
export const NO_LOCATION = '';

/**
 * A location as the merchant reads it.
 *
 * @param location A location, or NO_LOCATION.
 * @returns The location, or "(No location)".
 */
export function locationLabel(location: string): string {
    return location === NO_LOCATION ? t('(No location)') : location;
}

/**
 * The locations to tick from: the account's, then "(No location)"; none when the account has no locations.
 *
 * @param found What the check found.
 * @returns The locations, in the order FastBound lists them.
 */
export function offeredLocations(found: FastBoundCheck): string[] {
    return found.locations.length > 0 ? Array.from(new Set([...found.locations, NO_LOCATION])) : [];
}

/**
 * "Smith Guns, FFL 1-23-45678, 132 firearms in inventory", leaving out what FastBound did not send.
 *
 * @param account The account the check found.
 * @returns The line; the account number stands in for a missing name.
 */
export function accountLine(account: FastBoundCheck['account']): string {
    const parts = [account.name || account.number];

    if (account.ffl_number) {
        parts.push(t('FFL {number}', { number: account.ffl_number }));
    }

    if (typeof account.items_in_inventory === 'number') {
        parts.push(tn('{count} firearm in inventory', '{count} firearms in inventory', account.items_in_inventory));
    }

    return parts.join(', ');
}

/**
 * "Jane Smith (jane@smithguns.com)", or the email alone when that is all FastBound has.
 *
 * @param user One of the account's users.
 * @returns The option's label.
 */
export function userLabel(user: FastBoundUser): string {
    return user.name && user.name !== user.email ? `${user.name} (${user.email})` : user.email;
}

/** What the second step adds to the save. */
export type FastBoundChoices = Omit<SaveFastBoundBody, 'account_number' | 'api_key'>;

/** The second step's fields: the user's email, the ticked acquire types and locations, and used firearms. */
export type ChoicesFormValues = { user: string; acquireTypes: string[]; locations: string[]; includeUsed: boolean };

/**
 * Where the second step starts: connecting, the first user, the suggested acquire types, every location and no used
 * firearms; editing, what is stored, less what FastBound no longer lists (a stored user it no longer lists gives way to
 * the first). A stored null acquire type list (a connection from before the choice) starts from the suggestion, not all
 * ticked: the owner's call, so a customer's gun is never listed for sale unasked.
 *
 * @param found What the check found.
 * @param editing The connection being edited, or none when connecting.
 * @returns The fields' first values.
 */
export function startingChoices(found: FastBoundCheck, editing: FastBoundConnection | undefined): ChoicesFormValues {
    const storedUser = editing?.audit_user_email?.toLowerCase();
    const user = found.users.find(candidate => candidate.email.toLowerCase() === storedUser) ?? found.users[0];
    const storedTypes = editing?.acquire_types ?? found.suggested_acquire_types;
    const storedLocations = editing?.locations;
    const offered = offeredLocations(found);

    return {
        user: user?.email ?? '',
        acquireTypes: found.acquire_types.filter(type => storedTypes.includes(type)),
        locations: storedLocations ? offered.filter(location => storedLocations.includes(location)) : offered,
        includeUsed: editing?.include_used ?? false,
    };
}

/**
 * A ticked list after one box changes, kept in the order offered.
 *
 * @param offered The values offered.
 * @param ticked The values ticked now.
 * @param value The value whose box changed.
 * @param isTicked Whether it is ticked now.
 * @returns The ticked values.
 */
export function withTicked(offered: string[], ticked: string[], value: string, isTicked: boolean): string[] {
    return offered.filter(candidate => (candidate === value ? isTicked : ticked.includes(candidate)));
}

/**
 * Why the second step cannot be saved: a row with boxes and none ticked would list nothing.
 *
 * @param found What the check found.
 * @param values The second step's fields.
 * @returns The sentence, or null when it can be saved.
 */
export function untickedProblem(found: FastBoundCheck, values: ChoicesFormValues): string | null {
    if (found.acquire_types.length > 0 && values.acquireTypes.length === 0) {
        return t('Tick at least one acquire type.');
    }

    if (offeredLocations(found).length > 0 && values.locations.length === 0) {
        return t('Tick at least one location.');
    }

    return null;
}

/**
 * The choices the save sends: the ticked lists, never null for "all ticked", so a type or location FastBound adds later
 * stays unlisted until it is ticked. Null goes only for a row the account offered nothing in.
 *
 * @param found What the check found.
 * @param values The second step's fields.
 * @returns The choices, with the user only when the account has one.
 */
export function choicesBody(found: FastBoundCheck, values: ChoicesFormValues): FastBoundChoices {
    const choices: FastBoundChoices = {
        include_used: values.includeUsed,
        acquire_types: found.acquire_types.length > 0 ? values.acquireTypes : null,
        locations: offeredLocations(found).length > 0 ? values.locations : null,
    };

    if (values.user !== '') {
        choices.audit_user_email = values.user;
    }

    return choices;
}

/**
 * The body the check sends: the trimmed account number, the key only when one was typed.
 *
 * @param accountNumber The account number as typed.
 * @param apiKey The API key as typed, empty to use the stored one.
 * @returns The request body.
 */
export function checkFastBoundBody(accountNumber: string, apiKey: string): CheckFastBoundBody {
    const body: CheckFastBoundBody = { account_number: accountNumber.trim() };
    const key = apiKey.trim();

    if (key !== '') {
        body.api_key = key;
    }

    return body;
}

/**
 * The body a connect or an edit sends: the check's credentials, and the choices from the second step.
 *
 * @param accountNumber The account number as typed.
 * @param apiKey The API key as typed, empty to keep the stored one.
 * @param choices What the second step chose.
 * @returns The request body.
 */
export function saveFastBoundBody(accountNumber: string, apiKey: string, choices: FastBoundChoices): SaveFastBoundBody {
    return { ...checkFastBoundBody(accountNumber, apiKey), ...choices };
}

/**
 * "every 5 minutes", or "every minute" for one.
 *
 * @param minutes The interval in minutes.
 * @returns The interval in words.
 */
export function everyMinutes(minutes: number): string {
    return minutes === 1 ? t('every minute') : t('every {count} minutes', { count: minutes });
}

/**
 * The text with its first letter in upper case.
 *
 * @param text Any text.
 * @returns The same text, capitalised.
 */
export function capitalise(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * "just now", "2 minutes ago", "3 hours ago", "4 days ago"; a time ahead of `now` reads as just now.
 *
 * @param iso The time, as the backend sent it.
 * @param now This browser's clock, in milliseconds.
 * @returns The time relative to now, or the value as stored when it cannot be read.
 */
export function relativeTime(iso: string, now: number): string {
    const then = Date.parse(iso);

    if (Number.isNaN(then)) {
        return iso;
    }

    const seconds = Math.max(0, Math.floor((now - then) / 1000));

    if (seconds < 60) {
        return t('just now');
    }

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
        return tn('{count} minute ago', '{count} minutes ago', minutes);
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
        return tn('{count} hour ago', '{count} hours ago', hours);
    }

    return tn('{count} day ago', '{count} days ago', Math.floor(hours / 24));
}


/**
 * The exact time, for hovering over a relative one.
 *
 * @param iso The time, as the backend sent it.
 * @returns The time to the minute in the browser's locale, or the value as stored when it cannot be read.
 */
export function asMinute(iso: string): string {
    const date = new Date(iso);

    return Number.isNaN(date.getTime())
        ? iso
        : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
