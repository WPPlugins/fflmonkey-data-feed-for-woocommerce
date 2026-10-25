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

import type { ConfirmOptions } from './confirm-options';

/** The attribute a host form carries to be asked about before it posts; the others carry the window's words. */
export const CONFIRM_TITLE_ATTRIBUTE = 'data-ffl-confirm-title';

/**
 * Whether a host form asks before it posts.
 *
 * @param target What was submitted.
 * @returns True for a form carrying the window's title.
 */
export function asksBeforePosting(target: EventTarget | null): target is HTMLFormElement {
    return target instanceof HTMLFormElement && target.hasAttribute(CONFIRM_TITLE_ATTRIBUTE);
}

/**
 * The window a host form asks in, in the host's own words: its title, what the action stops, Keep and the action.
 *
 * @param form The host's form.
 * @returns The confirmation to ask.
 */
export function hostFormQuestion(form: HTMLFormElement): ConfirmOptions {
    return {
        title: form.getAttribute(CONFIRM_TITLE_ATTRIBUTE) ?? '',
        body: form.getAttribute('data-ffl-confirm-text') ?? undefined,
        cancelLabel: form.getAttribute('data-ffl-confirm-keep') ?? undefined,
        confirmLabel: form.getAttribute('data-ffl-confirm-go') ?? undefined,
        destructive: true,
    };
}

/**
 * Posts a host form the merchant agreed to, marked so neither the screens nor the host's own script ask again.
 *
 * @param form The host's form.
 */
export function postConfirmed(form: HTMLFormElement): void {
    form.dataset.fflConfirmed = '1';

    if (typeof form.requestSubmit === 'function') {
        form.requestSubmit();

        return;
    }

    delete form.dataset.fflConfirmed;
    form.submit();
}

/**
 * Whether a submit is the one the merchant already agreed to, clearing the mark so the next press asks again.
 *
 * @param form The host's form.
 * @returns True when it may post.
 */
export function isConfirmedPost(form: HTMLFormElement): boolean {
    if (form.dataset.fflConfirmed !== '1') return false;

    delete form.dataset.fflConfirmed;

    return true;
}
