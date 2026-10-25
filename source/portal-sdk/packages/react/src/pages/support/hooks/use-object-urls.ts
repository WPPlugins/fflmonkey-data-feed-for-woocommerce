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

import { useEffect, useReducer, useRef } from 'react';

/**
 * An object URL per local file, made once and released when the file goes.
 *
 * @param files The files, in order.
 * @returns A URL per file, empty until it is made.
 */
export function useObjectUrls(files: File[]): string[] {
    const madeUrls = useRef(new Map<File, string>());
    const [, redraw] = useReducer((count: number) => count + 1, 0);

    useEffect(() => {
        if (typeof URL.createObjectURL !== 'function') return;
        const urlsByFile = madeUrls.current;
        let hasChanged = false;

        for (const file of files) {
            if (urlsByFile.has(file)) continue;
            urlsByFile.set(file, URL.createObjectURL(file));
            hasChanged = true;
        }

        for (const [file, url] of urlsByFile) {
            if (files.includes(file)) continue;
            URL.revokeObjectURL(url);
            urlsByFile.delete(file);
            hasChanged = true;
        }

        if (hasChanged) redraw();
    });

    useEffect(() => {
        const urlsByFile = madeUrls.current;

        return () => {
            for (const url of urlsByFile.values()) URL.revokeObjectURL(url);
            urlsByFile.clear();
        };
    }, []);

    return files.map(file => madeUrls.current.get(file) ?? '');
}
