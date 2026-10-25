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

import { PortalApiError } from './errors';
import type { PortalHost } from './host';
import { t } from './i18n';
import { PORTAL_SDK_VERSION } from './version';

/** A query string's values. An array goes out as repeated `key[]=`; null and undefined are left out. */
export type Query = Record<string, string | number | boolean | null | undefined | ReadonlyArray<string | number>>;

/** One request's options. */
export type RequestOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    query?: Query;
    /** A plain value is sent as JSON; a FormData (an upload) as multipart, with the browser's own boundary. */
    body?: unknown;
    signal?: AbortSignal;
    /** `text` for a file the page saves itself, e.g. a CSV export. */
    as?: 'json' | 'text';
};

/** What a request answered with. */
export type PortalResponse<T> = { data: T; status: number; headers: Headers };

/** The one way a screen talks to the portal API. */
export type PortalClient = {
    request<T = unknown>(path: string, options?: RequestOptions): Promise<PortalResponse<T>>;
};

/** The part of a host the transport reads. */
type TransportHost = Pick<PortalHost, 'apiBase' | 'auth' | 'platform'>;

const API_PREFIX = '/api/portal';

/**
 * A client for the portal API. With `host.auth` every request carries a portal token and no cookie, and a
 * 401 gets one forced refresh and one retry before `host.auth.lost()` is called; without it the
 * same-origin cookie does the work. Every request names the client in `X-FFL-Portal-Client`.
 *
 * @param host Where the API lives, the credential, and the platform named in every request.
 * @returns A client whose `request` resolves with the parsed body or rejects with `PortalApiError`.
 */
export function createPortalClient(host: TransportHost): PortalClient {
    const base = host.apiBase.replace(/\/+$/, '') + API_PREFIX;

    async function send<T>(path: string, options: RequestOptions, hasRefreshed: boolean): Promise<PortalResponse<T>> {
        const headers = await headersFor(host, hasRefreshed);
        const body = encodeBody(options.body, headers);
        const response = await perform(base + normalise(path) + serialise(options.query), {
            method: options.method ?? 'GET',
            headers,
            body,
            signal: options.signal,
            credentials: host.auth ? 'omit' : 'include',
        });

        if (response.status === 401 && host.auth && !hasRefreshed) {
            return send<T>(path, options, true);
        }

        const data = await readBody(response, options.as ?? 'json');

        if (!response.ok) {
            if (response.status === 401) {
                host.auth?.lost?.();
            }
            throw new PortalApiError(response.status, data, undefined, response.headers.get('X-FFL-Error-Reference'));
        }

        return { data: data as T, status: response.status, headers: response.headers };
    }

    return {
        request: (path, options = {}) => send(path, options, false),
    };
}

/**
 * The headers every request carries, with the portal token when the host has one.
 *
 * @param host The host whose token and platform go on the request.
 * @param hasRefreshed True on the retry, which asks for a fresh token.
 * @returns The headers.
 */
async function headersFor(host: TransportHost, hasRefreshed: boolean): Promise<Headers> {
    const headers = new Headers({
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-FFL-Portal-Client': `portal-sdk/${PORTAL_SDK_VERSION} (${host.platform})`,
    });

    if (host.auth) {
        const { token } = await host.auth.token(hasRefreshed ? { refresh: true } : undefined);
        headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
}

/**
 * The request body as the browser sends it.
 *
 * @param body A FormData, a JSON-serialisable value, or undefined.
 * @param headers The request's headers, given the JSON content type when the body is JSON.
 * @returns The FormData as is, the value as JSON text, or undefined.
 */
function encodeBody(body: unknown, headers: Headers): BodyInit | undefined {
    if (body instanceof FormData) return body;
    if (body === undefined) return undefined;

    headers.set('Content-Type', 'application/json');

    return JSON.stringify(body);
}

/**
 * The fetch itself.
 *
 * @param url The full URL.
 * @param init The request's method, headers, body, signal and credentials.
 * @returns The response, whatever its status.
 * @throws PortalApiError With status 0 when no answer came at all; an abort is rethrown as it is.
 */
async function perform(url: string, init: RequestInit): Promise<Response> {
    try {
        return await fetch(url, init);
    } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'AbortError') {
            throw cause;
        }
        throw new PortalApiError(0, null, t('The FFL Monkey service could not be reached.'));
    }
}

/**
 * A path with exactly one leading slash.
 *
 * @param path The path as the caller wrote it.
 * @returns The path, prefixed with `/` when it had none.
 */
function normalise(path: string): string {
    return path.startsWith('/') ? path : `/${path}`;
}

/**
 * A query string: arrays as repeated `key[]=`, null and undefined left out.
 *
 * @param query The values, or undefined.
 * @returns The query string with its leading `?`, or an empty string when there is nothing to send.
 */
export function serialise(query: Query | undefined): string {
    if (!query) return '';

    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
        if (value === null || value === undefined) continue;

        if (Array.isArray(value)) {
            for (const item of value) params.append(`${key}[]`, String(item));
        } else {
            params.append(key, String(value));
        }
    }

    const text = params.toString();

    return text === '' ? '' : `?${text}`;
}

/**
 * The response body, read once.
 *
 * @param response The response.
 * @param format `json` to parse the text, `text` to return it as it is.
 * @returns Null for no content or an empty body, the parsed JSON, or the text when it is not JSON.
 */
async function readBody(response: Response, format: 'json' | 'text'): Promise<unknown> {
    if (response.status === 204) return null;

    const text = await response.text();

    if (format === 'text') return text;
    if (text === '') return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}
