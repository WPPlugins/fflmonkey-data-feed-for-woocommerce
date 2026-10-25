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

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import { partFromSearch, type SettingsPart } from './settings-anchor-model';

/**
 * One element per part of Settings, and the part the address names scrolled into view once it has rendered.
 *
 * @returns The ref to put on each part.
 */
export function useSettingsAnchors() {
    const { search } = useLocation();
    const part = partFromSearch(search);
    const plan = useRef<HTMLDivElement>(null);
    const store = useRef<HTMLDivElement>(null);
    const connection = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (part === null) return;

        const anchors: Record<SettingsPart, typeof plan> = { plan, store, connection };

        anchors[part].current?.scrollIntoView({ block: 'start' });
    }, [part]);

    return { plan, store, connection };
}
