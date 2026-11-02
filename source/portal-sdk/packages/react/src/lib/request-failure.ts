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

import { msg, t } from '../i18n/index';

/** The response header that names a failed request in FFL Monkey's log, as Axios spells it. */
export const REFERENCE_HEADER = 'x-ffl-error-reference';

/** The sentences for refusals a merchant can act on, by the reason or code the server gave. */
const BY_REASON: Readonly<Record<string, string>> = {
    origin_not_allowed: msg("This page is open at an address other than your store's address on its licence, so it cannot save. Open your store's admin at its own address and try again."),
    read_only_operator: msg('You opened this store as FFL Monkey staff, read only, so nothing is saved.'),
    wrong_product: msg('This screen belongs to the other product\'s licence, so it cannot save here. Reload the page and try again.'),
    license_changed: msg('This store\'s licence changed after this page opened. Reload the page and try again.'),
    expired: msg('Your session ended. Reload the page and try again.'),
    invalid_token: msg('Your session ended. Reload the page and try again.'),
};

/** The sentences for a failure whose answer said nothing a merchant can read, by its status. */
const BY_STATUS: Readonly<Record<number, string>> = {
    401: msg('Your session ended. Reload the page and try again.'),
    403: msg('FFL Monkey refused this for your store. Reload the page and try again.'),
    404: msg('This is no longer there. Reload the page to see what is.'),
    429: msg('Too many attempts in a short time. Wait a minute and try again.'),
};

/** The framework's stock messages, which say less than the sentences above and are never translated. */
const FRAMEWORK_MESSAGES = new Set(['Too Many Attempts.', 'This action is unauthorized.', 'CSRF token mismatch.', 'Unauthenticated.', 'Server Error']);

const UNREACHABLE = msg('FFL Monkey could not be reached. Check your connection and try again.');
const OUR_SIDE = msg('Something went wrong on our side. Try again in a moment.');

/** What a failed request can carry: RTK Query's error ({ status, data, reference }) or the core transport's PortalApiError ({ status, body, error, reason, reference }). */
type Failure = { status?: unknown; data?: unknown; body?: unknown; error?: unknown; reason?: unknown; reference?: unknown };

/** Answers a person can act on alone: a value to correct, a state to change, a wait. */
const SELF_SERVICE_STATUSES: ReadonlySet<number> = new Set([409, 422, 429]);

/**
 * What to tell the merchant about a failed request, in words they can act on, and the reference FFL Monkey's log knows
 * it by when the failure is technical.
 *
 * @param failure What the request rejected with.
 * @param fallback What failed ("Save failed"), said alone when nothing better is known, or before why when the status says.
 * @param known Sentences for this screen's own codes, which win over everything else.
 * @returns The sentence, followed by "Reference: BE-…" when support would have to look the failure up.
 */
export function explainFailure(failure: unknown, fallback: string, known: Readonly<Record<string, string>> = {}): string {
    return withReference(sentenceFor(failure, fallback, known), failure);
}

/**
 * Whether the merchant can act on a failure alone, with nothing for support to look up.
 *
 * @param failure What the request rejected with.
 * @returns True for a 409, 422 or 429.
 */
function isSelfService(failure: unknown): boolean {
    const status = readFailure(failure).status;

    return status !== null && SELF_SERVICE_STATUSES.has(status);
}

/**
 * A sentence with the failure's reference after it, when the answer carried one and the failure is technical.
 *
 * @param sentence What to tell the merchant.
 * @param failure What the request rejected with.
 * @returns The sentence, and "Reference: BE-…" after it when support would have to look the failure up.
 */
export function withReference(sentence: string, failure: unknown): string {
    const reference = failureReference(failure);

    return reference === null || isSelfService(failure) ? sentence : `${sentence} ${t('Reference: {reference}', { reference })}`;
}

/**
 * The reference FFL Monkey's log knows a failed request by.
 *
 * @param failure What the request rejected with.
 * @returns The reference, or null when the answer carried none.
 */
export function failureReference(failure: unknown): string | null {
    const reference = asFailure(failure).reference;

    return typeof reference === 'string' && reference !== '' ? reference : null;
}

/**
 * The code the server refused with, such as `no_account_user`.
 *
 * @param failure What the request rejected with.
 * @returns The code, or null when the answer carried none.
 */
export function failureCode(failure: unknown): string | null {
    return readFailure(failure).code;
}

/**
 * The server's own sentence for a failure, when it gave one a merchant can read: never a 5xx's, which is the framework's.
 *
 * @param failure What the request rejected with.
 * @returns The sentence, or null.
 */
export function serverSentence(failure: unknown): string | null {
    const { status, message } = readFailure(failure);

    return status !== null && status >= 500 ? null : message;
}

/**
 * The best sentence for a failure: this screen's code, the server's own sentence, a reason we know, then what failed and
 * why, by the status or for no answer at all.
 *
 * @param failure What the request rejected with.
 * @param fallback What failed, said when nothing better is known.
 * @param known This screen's own codes.
 * @returns The sentence.
 */
function sentenceFor(failure: unknown, fallback: string, known: Readonly<Record<string, string>>): string {
    const { status, code, reason } = readFailure(failure);
    const named = (code !== null ? known[code] : undefined);
    if (named !== undefined) return t(named);

    const fromServer = serverSentence(failure);
    if (fromServer !== null) return fromServer;

    const shared = (reason !== null ? BY_REASON[reason] : undefined) ?? (code !== null ? BY_REASON[code] : undefined);
    if (shared !== undefined) return t(shared);

    const why = whyByStatus(failure, status);

    return why === null ? fallback : `${withStop(fallback)} ${t(why)}`;
}

/**
 * A sentence ending in a stop, so another can follow it.
 *
 * @param sentence The sentence.
 * @returns It, with a full stop added when it ends without one.
 */
function withStop(sentence: string): string {
    return /[.!?…]$/.test(sentence) ? sentence : `${sentence}.`;
}

/**
 * Why a request failed, from its status alone, or because nothing answered.
 *
 * @param failure What the request rejected with.
 * @param status Its status, or null.
 * @returns The reason, untranslated, or null when the status says nothing more.
 */
function whyByStatus(failure: unknown, status: number | null): string | null {
    if (isUnanswered(failure, status)) return UNREACHABLE;
    if (status === null) return null;
    if (status >= 500) return OUR_SIDE;

    return BY_STATUS[status] ?? null;
}

/**
 * Whether the request got no answer at all: the core transport's status 0, or RTK Query's error with neither a status nor
 * a body. An Error with no status, or no failure at all, is not a request's failure.
 *
 * @param failure What the request rejected with.
 * @param status Its status, or null.
 * @returns True when nothing answered.
 */
function isUnanswered(failure: unknown, status: number | null): boolean {
    if (status === 0) return true;
    if (status !== null || typeof failure !== 'object' || failure === null || failure instanceof Error) return false;

    const shape = failure as Failure;

    return shape.data === undefined && shape.body === undefined;
}

/**
 * The status, code, reason and readable message a failure carries.
 *
 * @param failure What the request rejected with.
 * @returns Each, or null where it has none.
 */
function readFailure(failure: unknown): { status: number | null; code: string | null; reason: string | null; message: string | null } {
    const shape = asFailure(failure);
    const envelope = asRecord(shape.data ?? shape.body);

    return {
        status: typeof shape.status === 'number' ? shape.status : null,
        code: textOf(envelope.error) ?? textOf(shape.error),
        reason: textOf(envelope.reason) ?? textOf(shape.reason),
        message: readableMessage(envelope.message),
    };
}

/**
 * A server message a merchant can read: words, not a machine code like `forbidden`, nor one of the framework's stock messages.
 *
 * @param message The envelope's message.
 * @returns The message, or null when it is empty, not text, or a code.
 */
function readableMessage(message: unknown): string | null {
    const text = textOf(message);
    if (text === null || /^[a-z0-9_.]+$/.test(text) || FRAMEWORK_MESSAGES.has(text) || /method is not supported for route/i.test(text)) return null;

    return text;
}

/**
 * A value as non-empty text.
 *
 * @param value Anything.
 * @returns The trimmed text, or null.
 */
function textOf(value: unknown): string | null {
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/**
 * A failure as an object to read fields from.
 *
 * @param failure What the request rejected with.
 * @returns Its fields, or none.
 */
function asFailure(failure: unknown): Failure {
    return typeof failure === 'object' && failure !== null ? (failure as Failure) : {};
}

/**
 * A response body as an object to read fields from.
 *
 * @param body The body.
 * @returns Its fields, or none.
 */
function asRecord(body: unknown): Record<string, unknown> {
    return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
}
