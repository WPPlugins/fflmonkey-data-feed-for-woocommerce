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

import { msg, t } from '../../../i18n/index';
import { explainFailure, withReference } from '../../../lib/request-failure';

/** What to do after a message or a ticket could not be sent. */
export type SendFailure = { shouldReupload: boolean; message: string };

const UPLOAD_GONE = msg('A file had expired and is uploading again. Send once it is up.');

/**
 * Reads a failed send: an expired upload asks for the files again; a rate limit and no answer get their own words, and a
 * refusal is explained, with the reference FFL Monkey's log knows it by.
 *
 * @param failure What the request rejected with.
 * @param rateLimited What to say on a 429.
 * @param otherwise What to say when nothing answered.
 * @returns Whether to upload the files again, and what to say.
 */
export function sendFailure(failure: unknown, rateLimited: string, otherwise: string): SendFailure {
    const answer = failure as { status?: number; data?: { error?: string } } | null;

    if (answer?.data?.error === 'upload_gone') return { shouldReupload: true, message: t(UPLOAD_GONE) };
    if (answer?.status === 429) return { shouldReupload: false, message: withReference(rateLimited, failure) };
    if (typeof answer?.status !== 'number') return { shouldReupload: false, message: otherwise };

    return { shouldReupload: false, message: explainFailure(failure, t('Not sent. Try again in a moment.')) };
}
