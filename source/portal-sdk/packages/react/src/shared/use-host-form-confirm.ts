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

import { useEffect, type RefObject } from 'react';

import { useConfirm } from './confirm-dialog';
import { asksBeforePosting, hostFormQuestion, isConfirmedPost, postConfirmed } from './host-form-confirm-model';

/**
 * Asks in the screens' own window before a host form placed in a slot posts, when the form says to
 * (`data-ffl-confirm-title`), and posts it once the merchant agrees.
 *
 * @param slotRef The slot the host's form is placed in.
 */
export function useHostFormConfirm(slotRef: RefObject<HTMLSlotElement | null>): void {
    const confirm = useConfirm();

    useEffect(() => {
        const slot = slotRef.current;

        if (!slot) return undefined;

        const askBeforePosting = (event: Event) => {
            const form = event.target;

            if (!asksBeforePosting(form) || isConfirmedPost(form)) return;

            event.preventDefault();
            void confirm(hostFormQuestion(form)).then(isConfirmed => {
                if (isConfirmed) postConfirmed(form);
            });
        };

        slot.addEventListener('submit', askBeforePosting);

        return () => slot.removeEventListener('submit', askBeforePosting);
    }, [slotRef, confirm]);
}
