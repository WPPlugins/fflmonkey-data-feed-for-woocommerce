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

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { activeElementFrom, eventIsInside } from '../lib/dom';

const ITEM_SELECTOR = '[role="menuitem"]:not([disabled])';

/**
 * A More actions menu's state: open or closed, closing on a press outside or Escape, the arrows moving through its items.
 *
 * @returns The open state, the refs the menu's parts take, and its handlers.
 */
export function useActionsMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const closeOnPressOutside = (event: Event) => {
            if (!eventIsInside(event, containerRef.current)) setIsOpen(false);
        };

        document.addEventListener('mousedown', closeOnPressOutside);
        listRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus();

        return () => document.removeEventListener('mousedown', closeOnPressOutside);
    }, [isOpen]);

    const close = (isFocusReturned: boolean) => {
        setIsOpen(false);
        if (isFocusReturned) buttonRef.current?.focus();
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!isOpen) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);

            return;
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            moveFocus(listRef.current, event.key === 'ArrowDown' ? 1 : -1);
        }
    };

    return {
        isOpen,
        containerRef,
        buttonRef,
        listRef,
        toggle: () => setIsOpen(open => !open),
        close,
        onKeyDown,
    };
}

/**
 * Moves the focus to the next or the previous item, wrapping at either end.
 *
 * @param list The menu's list.
 * @param step 1 for the next item, -1 for the previous one.
 */
function moveFocus(list: HTMLElement | null, step: number): void {
    const items = Array.from(list?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

    if (items.length === 0) return;

    const current = items.indexOf(activeElementFrom(list) as HTMLElement);
    items[(current + step + items.length) % items.length].focus();
}
