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

import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import type { PortalHost } from '../../../core/src/index';
import { PORTAL_SDK_VERSION } from '../../../core/src/version';
import { PORTAL_UNAUTHORIZED_EVENT } from './unauthorized-event';

/** The part of a host the transport reads. */
type TransportHost = Pick<PortalHost, 'apiBase' | 'auth' | 'platform'>;

/** Marks a request already retried once after a token refresh, on the config itself. */
type Retryable = { fflRetried?: boolean };

/** The client every screen's API call goes through. With `host.auth` it sends a portal token and no cookie, otherwise the same-origin cookie. */
const api = axios.create({
    baseURL: '/api/portal',
    withCredentials: true,
    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
    headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

let host: TransportHost | null = null;

/** The licence this page loaded, named on every later request on the cookie path. */
let pinnedLicense: string | null = null;

/**
 * Points every request at this host's API and credential. Idempotent.
 *
 * @param nextHost Where the API lives, the credential, and the platform named in every request.
 */
export function configurePortalTransport(nextHost: TransportHost): void {
    if (isAnotherSession(nextHost)) {
        pinnedLicense = null;
    }

    host = nextHost;
    api.defaults.baseURL = `${nextHost.apiBase.replace(/\/+$/, '')}/api/portal`;
    api.defaults.withCredentials = nextHost.auth === undefined;
}

/**
 * Whether a host is another backend or another kind of credential than the current one.
 *
 * @param nextHost The host being configured.
 * @returns True when the pinned licence no longer applies.
 */
function isAnotherSession(nextHost: TransportHost): boolean {
    return host === null || nextHost.apiBase !== host.apiBase || (nextHost.auth === undefined) !== (host.auth === undefined);
}

/**
 * Tells the screens the session has ended.
 *
 * @param envelope The server's response body, or undefined when no request was made.
 */
function announceUnauthorized(envelope: unknown): void {
    if (typeof window === 'undefined') return;

    window.dispatchEvent(new CustomEvent(PORTAL_UNAUTHORIZED_EVENT, { detail: { envelope } }));
}

/**
 * The portal token for a request, refreshed when the request is a retry.
 *
 * @param auth The host's credential.
 * @param isRetry True when the request is being retried after a 401.
 * @returns The token.
 * @throws Whatever the host threw; the session is announced as ended first.
 */
async function portalTokenFor(auth: NonNullable<TransportHost['auth']>, isRetry: boolean): Promise<string> {
    try {
        const { token } = await auth.token(isRetry ? { refresh: true } : undefined);

        return token;
    } catch (refusal) {
        announceUnauthorized(undefined);
        throw refusal;
    }
}

/**
 * Names the client on every request, the pinned licence on the cookie path, and the portal token on the token path.
 *
 * @param config The outgoing request.
 * @returns The same request with its headers set.
 */
async function withPortalHeaders(config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> {
    config.headers.set('X-FFL-Portal-Client', `portal-sdk/${PORTAL_SDK_VERSION} (${host?.platform ?? 'woocommerce'})`);

    if (!host?.auth && pinnedLicense !== null) {
        config.headers.set('X-FFL-Portal-License', pinnedLicense);
    }

    if (host?.auth) {
        const token = await portalTokenFor(host.auth, (config as Retryable).fflRetried === true);
        config.headers.set('Authorization', `Bearer ${token}`);
    }

    return config;
}

/**
 * On the cookie path, the first licence answer names the licence every later request carries.
 *
 * @param response A successful response.
 * @returns The same response.
 */
function rememberLicense(response: AxiosResponse): AxiosResponse {
    if (!host?.auth && pinnedLicense === null && /(^|\/)license$/.test(response.config.url ?? '')) {
        const licenseId = (response.data as { license?: { id?: unknown } } | undefined)?.license?.id;

        if (typeof licenseId === 'string' && licenseId !== '') pinnedLicense = licenseId;
    }

    return response;
}

/**
 * A first 401 on the token path is retried once with a refreshed token; any other 401 ends the session.
 *
 * @param error The failed request.
 * @returns The retry's response, or a rejection with the original error.
 */
async function recoverFromUnauthorized(error: AxiosError): Promise<AxiosResponse> {
    const status = error?.response?.status;
    const config = error?.config as (InternalAxiosRequestConfig & Retryable) | undefined;

    if (status === 401 && host?.auth && config && config.fflRetried !== true) {
        const retryConfig: InternalAxiosRequestConfig & Retryable = { ...config, fflRetried: true };

        return api.request(retryConfig);
    }

    if (status === 401) {
        announceUnauthorized(error?.response?.data);
    }

    return Promise.reject(error);
}

api.interceptors.request.use(withPortalHeaders);
api.interceptors.response.use(rememberLicense, recoverFromUnauthorized);

export default api;
