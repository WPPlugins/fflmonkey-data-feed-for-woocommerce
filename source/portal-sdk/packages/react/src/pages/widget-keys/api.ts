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

import { api } from '../../redux/api';

/** One publishable `pk_live_` key and the origins it answers. */
export type WidgetKey = {
    id: number;
    name: string;
    /** Publishable; safe to expose in the UI. */
    key: string;
    allowed_origins: string[];
    status: 'active' | 'revoked';
    last_used_at: string | null;
    created_at: string | null;
};

const widgetKeysApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getWidgetKeys: build.query<{ widget_keys: WidgetKey[] }, void>({
            query: () => ({ url: '/ffl-checkout/widget-keys' }),
            providesTags: result =>
                result
                    ? [
                          ...result.widget_keys.map(({ id }) => ({
                              type: 'WidgetKey' as const,
                              id,
                          })),
                          { type: 'WidgetKey' as const, id: 'LIST' },
                      ]
                    : [{ type: 'WidgetKey' as const, id: 'LIST' }],
        }),

        mintWidgetKey: build.mutation<
            { widget_key: WidgetKey },
            { name: string; allowed_origins: string[] }
        >({
            query: body => ({
                url: '/ffl-checkout/widget-keys',
                method: 'POST',
                data: body,
            }),
            invalidatesTags: [{ type: 'WidgetKey', id: 'LIST' }],
        }),

        updateWidgetKey: build.mutation<
            { widget_key: WidgetKey },
            { id: number; name: string; allowed_origins: string[] }
        >({
            query: ({ id, name, allowed_origins }) => ({
                url: `/ffl-checkout/widget-keys/${id}`,
                method: 'PUT',
                data: { name, allowed_origins },
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'WidgetKey', id },
                { type: 'WidgetKey', id: 'LIST' },
            ],
        }),

        revokeWidgetKey: build.mutation<{ widget_key: WidgetKey }, { id: number }>({
            query: ({ id }) => ({
                url: `/ffl-checkout/widget-keys/${id}/revoke`,
                method: 'POST',
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'WidgetKey', id },
                { type: 'WidgetKey', id: 'LIST' },
            ],
        }),

        deleteWidgetKey: build.mutation<void, { id: number }>({
            query: ({ id }) => ({
                url: `/ffl-checkout/widget-keys/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'WidgetKey', id },
                { type: 'WidgetKey', id: 'LIST' },
            ],
        }),
    }),
});

export const {
    useGetWidgetKeysQuery,
    useMintWidgetKeyMutation,
    useUpdateWidgetKeyMutation,
    useRevokeWidgetKeyMutation,
    useDeleteWidgetKeyMutation,
} = widgetKeysApi;
