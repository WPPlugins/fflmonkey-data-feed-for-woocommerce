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

import { useEffect, useRef, useState } from 'react';

import type { FastBoundDialogMode } from './use-fast-bound-dialog';

/** The FastBound dialog as the page opens it. */
export type FastBoundOpener = ReturnType<typeof useFastBoundOpener>;

/**
 * Which face the FastBound dialog opens on, or null while closed; focus goes back to the header button after it closes.
 *
 * @returns The open face, the header button's ref, and the openers and the close.
 */
export function useFastBoundOpener() {
    const [face, setFace] = useState<FastBoundDialogMode | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const shouldRefocus = useRef(false);

    useEffect(() => {
        if (face === null && shouldRefocus.current) {
            shouldRefocus.current = false;
            buttonRef.current?.focus();
        }
    }, [face]);

    return {
        face,
        buttonRef,
        openConnection: () => setFace('view'),
        openCredentials: () => setFace('edit'),
        close: () => {
            shouldRefocus.current = true;
            setFace(null);
        },
    };
}
