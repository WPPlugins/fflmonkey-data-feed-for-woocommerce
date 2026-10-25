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

export type SettingType = 'string' | 'int' | 'bool' | 'json';

/** One per-store setting as `/data-feed/settings` lists it. */
export type LicenseSettingRow = {
    key: string;
    type: SettingType;
    value: string | number | boolean | unknown | null;
    is_set: boolean;
};

/** The per-store settings; a save or a clear also refreshes Home, whose attention list reads them. */
const settingsApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getSettings: build.query<{ settings: LicenseSettingRow[] }, void>({
            query: () => ({ url: '/data-feed/settings' }),
            providesTags: result =>
                result
                    ? [
                          ...result.settings.map(({ key }) => ({ type: 'Setting' as const, id: key })),
                          { type: 'Setting' as const, id: 'LIST' },
                      ]
                    : [{ type: 'Setting' as const, id: 'LIST' }],
        }),

        upsertSetting: build.mutation<
            { setting: LicenseSettingRow },
            { key: string; value: unknown }
        >({
            query: ({ key, value }) => ({
                url: `/data-feed/settings/${key}`,
                method: 'PUT',
                data: { value },
            }),
            invalidatesTags: (_result, _error, { key }) => [
                { type: 'Setting', id: key },
                { type: 'Setting', id: 'LIST' },
                { type: 'Home', id: 'CURRENT' },
            ],
        }),

        deleteSetting: build.mutation<void, { key: string }>({
            query: ({ key }) => ({
                url: `/data-feed/settings/${key}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_result, _error, { key }) => [
                { type: 'Setting', id: key },
                { type: 'Setting', id: 'LIST' },
                { type: 'Home', id: 'CURRENT' },
            ],
        }),
    }),
});

export const {
    useGetSettingsQuery,
    useUpsertSettingMutation,
    useDeleteSettingMutation,
} = settingsApi;
