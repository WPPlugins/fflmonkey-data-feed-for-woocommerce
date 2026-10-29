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

/**
 * Whether an image is drawn: there is an address and it has not failed to load. A new address is tried again.
 *
 * @param source The image's address, or nothing.
 * @returns Whether to draw the image, and the handler for its error event.
 */
export function useImageFallback(source: string | null | undefined) {
    const [failedSource, setFailedSource] = useState<string | null>(null);

    return {
        isShown: Boolean(source) && failedSource !== source,
        onError: () => setFailedSource(source ?? null),
    };
}
