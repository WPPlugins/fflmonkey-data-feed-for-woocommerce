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

import { t } from './i18n';

/** A refusal from the portal API, carrying the server's own envelope (`{ error, reason?, message? }`, or Laravel's validation errors) whole in `body`. */
export class PortalApiError extends Error {
    readonly status: number;
    readonly error: string | null;
    readonly reason: string | null;
    readonly body: unknown;
    /** The reference FFL Monkey's log knows this failure by, from the answer's `X-FFL-Error-Reference` header. */
    readonly reference: string | null;

    /**
     * @param status The HTTP status, or 0 when the request never got an answer.
     * @param body The response body as parsed, kept whole.
     * @param message A message to use over the envelope's own.
     * @param reference The answer's error reference, when it carried one.
     */
    constructor(status: number, body: unknown, message?: string, reference?: string | null) {
        const envelope = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
        const error = typeof envelope.error === 'string' ? envelope.error : null;
        const reason = typeof envelope.reason === 'string' ? envelope.reason : null;
        const envelopeMessage = typeof envelope.message === 'string' ? envelope.message : null;

        super(message ?? envelopeMessage ?? error ?? t('Request failed with status {status}', { status }));

        this.name = 'PortalApiError';
        this.status = status;
        this.error = error;
        this.reason = reason;
        this.body = body;
        this.reference = reference ?? null;
    }

    /** No answer at all (offline, DNS, a CORS refusal), as opposed to an answer that said no. */
    get unreachable(): boolean {
        return this.status === 0;
    }
}
