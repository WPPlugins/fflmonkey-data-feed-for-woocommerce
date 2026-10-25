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

/**
 * Whether the page hosting the screens put an element into a `<slot>`, kept current as the host adds or removes it.
 *
 * @returns The ref the slot takes, and whether an element is assigned to it.
 */
export function useSlotFilled() {
    const slotRef = useRef<HTMLSlotElement>(null);
    const [isFilled, setIsFilled] = useState(false);

    useEffect(() => {
        const slot = slotRef.current;

        if (!slot || typeof slot.assignedElements !== 'function') return undefined;

        const update = () => setIsFilled(slot.assignedElements().length > 0);

        update();
        slot.addEventListener('slotchange', update);

        return () => slot.removeEventListener('slotchange', update);
    }, []);

    return { slotRef, isFilled };
}
