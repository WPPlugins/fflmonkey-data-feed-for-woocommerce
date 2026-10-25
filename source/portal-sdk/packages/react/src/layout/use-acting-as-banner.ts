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

import { useState } from 'react';

import { useHost } from '../host/context';
import { dateLocale } from '../i18n/index';
import api from '../lib/axios';
import type { ActingAs } from '../pages/license/api';

/**
 * When the operator's session ends, and a way to stop it that goes back to the console.
 *
 * @param actingAs The operator's session, from the licence bootstrap.
 * @returns The end as a clock time or null, whether the stop is in flight, and `stop`.
 */
export function useActingAsBanner(actingAs: ActingAs) {
    const { apiBase } = useHost();
    const [isStopping, setIsStopping] = useState(false);

    const stop = async () => {
        setIsStopping(true);
        try {
            await api({ url: '/admin/act-as/stop', method: 'post' });
        } finally {
            window.location.assign(`${apiBase.replace(/\/+$/, '')}/admin`);
        }
    };

    return { endsAt: endsAtLabel(actingAs.expires_at), isStopping, stop };
}

/**
 * A session's end as a clock time in the merchant's locale.
 *
 * @param expiresAt Unix seconds.
 * @returns The time, or null when it cannot be read.
 */
function endsAtLabel(expiresAt: number): string | null {
    const until = new Date(expiresAt * 1000);

    if (Number.isNaN(until.getTime())) return null;

    return until.toLocaleTimeString(dateLocale(), { hour: 'numeric', minute: '2-digit' });
}
