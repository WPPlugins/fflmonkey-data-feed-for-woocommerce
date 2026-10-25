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

import { useEffect, useState } from 'react';

import { useHost } from '../../host/context';
import { SLOW_AFTER_MS, progressDetail, progressTitle } from './distributors-model';
import { useLogoFailure, type LogoFailure } from './use-logo-failure';

/** What the progress panel shows. */
export type ConnectingPanelState = {
    isDone: boolean;
    title: string;
    detail: string;
    markUrl: string;
    logo: LogoFailure;
};

/**
 * The progress panel's words, the slow-check timer and the logo fallback.
 *
 * @param name       The distributor's name.
 * @param isDone     Whether the check has finished.
 * @param isVerified Whether the distributor checked the login.
 * @returns What the panel shows.
 */
export function useConnectingPanel(name: string, isDone: boolean, isVerified: boolean): ConnectingPanelState {
    const { apiBase } = useHost();
    const [isSlow, setIsSlow] = useState(false);
    const logo = useLogoFailure();

    useEffect(() => {
        if (isDone) return;
        const timer = window.setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
        return () => window.clearTimeout(timer);
    }, [isDone]);

    return {
        isDone,
        title: progressTitle(name, isDone, isVerified),
        detail: progressDetail(isDone, isVerified, isSlow),
        markUrl: `${apiBase}/brand/mark.svg`,
        logo,
    };
}
