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

import { msg, t } from '../../i18n/index';
import { explainFailure, failureCode, serverSentence } from '../../lib/request-failure';
import { SUBSCRIPTION_REFUSALS } from '../settings/fastbound-billing-errors';

/** The backend's codes in words, for an answer that carries no message. */
const KNOWN_ERRORS: Record<string, string> = {
    fastbound_credentials_rejected: msg('FastBound did not accept this account number and API key.'),
    fastbound_unreachable: msg("FFL Monkey couldn't reach FastBound. Try again in a few minutes."),
    fastbound_audit_user_unknown: msg('FastBound does not list that user as active on this account. Choose another.'),
    sync_too_soon: msg('FastBound synced less than a minute ago. Try again in a minute.'),
};

/**
 * What a refused request says: the backend's sentence, else its code in words, else what the shared explanation makes of
 * it, with the reference.
 *
 * @param error What the request threw.
 * @param fallback What to say when the answer carries nothing readable.
 * @returns A sentence for the merchant.
 */
export function failureMessage(error: unknown, fallback: string): string {
    return explainFailure(error, fallback, serverSentence(error) === null ? { ...KNOWN_ERRORS, ...SUBSCRIPTION_REFUSALS } : SUBSCRIPTION_REFUSALS);
}

/**
 * Why the page could not load: the add-on's refusal in words, else a plain sentence.
 *
 * @param error What the load threw.
 * @returns A sentence for the merchant.
 */
export function loadFailureMessage(error: unknown): string {
    const refusal = SUBSCRIPTION_REFUSALS[failureCode(error) ?? ''];

    return refusal === undefined ? t('FastBound could not be loaded. Reload the page to try again.') : t(refusal);
}

/**
 * The HTTP status a refused request carries, when it carries one.
 *
 * @param error What the request threw.
 * @returns The status code, or undefined.
 */
export function statusCodeOf(error: unknown): number | undefined {
    return (error as { status?: number }).status;
}
