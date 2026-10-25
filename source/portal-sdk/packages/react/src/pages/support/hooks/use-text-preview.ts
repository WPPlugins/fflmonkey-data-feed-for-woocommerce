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

/** How much of a text file the viewer reads. */
const TEXT_PREVIEW_BYTES = 200 * 1024;

/**
 * The start of a local text file, as text.
 *
 * @param source The file's object URL.
 * @returns Its first part, null while it loads, empty when it could not be read.
 */
export function useTextPreview(source: string): string | null {
    const [text, setText] = useState<string | null>(null);

    useEffect(() => {
        let isLive = true;

        fetch(source)
            .then(response => response.blob())
            .then(blob => blob.slice(0, TEXT_PREVIEW_BYTES).text())
            .then(content => isLive && setText(content))
            .catch(() => isLive && setText(''));

        return () => {
            isLive = false;
        };
    }, [source]);

    return text;
}
