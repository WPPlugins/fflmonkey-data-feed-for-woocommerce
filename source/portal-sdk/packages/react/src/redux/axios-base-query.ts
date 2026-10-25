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

import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosError, AxiosRequestConfig } from 'axios';

import api from '../lib/axios';
import { REFERENCE_HEADER } from '../lib/request-failure';

/** One request, as an endpoint describes it. */
interface QueryArgs {
    url: string;
    method?: AxiosRequestConfig['method'];
    data?: AxiosRequestConfig['data'];
    params?: AxiosRequestConfig['params'];
    headers?: AxiosRequestConfig['headers'];
}

/** A failed request: the status, the server's body, its own words, and the reference FFL Monkey's log knows it by. */
export interface QueryError {
    status?: number;
    data?: unknown;
    message?: string;
    reference?: string;
}

/** The RTK Query base query: every request goes through the shared Axios instance, with its token, headers and 401 handling. */
export const axiosBaseQuery: BaseQueryFn<QueryArgs, unknown, QueryError> = async ({
    url,
    method = 'GET',
    data,
    params,
    headers,
}) => {
    try {
        const result = await api({ url, method, data, params, headers });

        return { data: result.data };
    } catch (caught) {
        return { error: queryErrorFrom(caught as AxiosError) };
    }
};

/**
 * The server's envelope as RTK Query reports it.
 *
 * @param error The Axios error.
 * @returns The status, the body, the best message in it, and the reference when the answer carried one.
 */
function queryErrorFrom(error: AxiosError): QueryError {
    const body = error.response?.data as Record<string, unknown> | undefined;

    const reference = error.response?.headers?.[REFERENCE_HEADER];

    return {
        status: error.response?.status,
        data: body,
        message: messageFrom(body, error.message),
        ...(typeof reference === 'string' && reference !== '' ? { reference } : {}),
    };
}

/**
 * The message a response body carries.
 *
 * @param body The server's body, when it is an object.
 * @param fallback Axios's own message.
 * @returns `message`, else `error`, else the fallback.
 */
function messageFrom(body: Record<string, unknown> | undefined, fallback: string): string {
    if (typeof body?.message === 'string') return body.message;
    if (typeof body?.error === 'string') return body.error;

    return fallback;
}
