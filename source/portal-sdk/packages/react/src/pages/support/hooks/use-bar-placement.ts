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

import { useState, type SyntheticEvent } from 'react';

import { barPlacement, type BarPlacement } from '../lib/placement';

/**
 * Where a message's reaction bar goes, measured each time the message is pointed at or focused.
 *
 * @param isMine Whether the store wrote the message.
 * @returns The placement, and the handler that measures it.
 */
export function useBarPlacement(isMine: boolean) {
    const [placement, setPlacement] = useState<BarPlacement>('beside');

    return {
        placement,
        measure: (event: SyntheticEvent<HTMLElement>) => {
            const bubble = event.currentTarget;
            const thread = bubble.closest('.ffl-thread');
            if (!thread) return;
            setPlacement(barPlacement(bubble.getBoundingClientRect(), thread.getBoundingClientRect(), isMine));
        },
    };
}
