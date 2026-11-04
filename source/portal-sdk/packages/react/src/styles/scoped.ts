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

import { useLayoutEffect, type RefObject } from 'react';

import { declareFontsOnDocument } from './document-fonts';

/**
 * Attach a stylesheet to wherever `ref` renders: the document, or the shadow
 * root of <ffl-portal>. Once per root and id, however many times it is asked.
 *
 * For a sheet only one screen needs (ag-grid's, about 250 KB, Inventory only),
 * so it is not carried by every other screen. A `<style>` rather than an
 * adopted sheet so it works the same in both places and in jsdom. In a shadow
 * root, the fonts the sheet declares are declared on the document as well
 * (ag-grid's icon font).
 *
 * Checked after EVERY render, not once: a screen that renders a loading state
 * first has no element for `ref` on its first render, and a check that ran
 * only then found nothing and never looked again. Seen in wp-admin: the
 * inventory grid rendered with no styles at all. The check is one
 * querySelector, and attaches nothing twice.
 */
export function useScopedStyles(ref: RefObject<Element | null>, id: string, css: string): void {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useLayoutEffect(() => {
        const node = ref.current;
        if (!node) return;

        const root = node.getRootNode();
        const container = root instanceof ShadowRoot ? root : document.head;

        if (container.querySelector(`style[data-ffl-style="${id}"]`)) return;

        const style = document.createElement('style');
        style.setAttribute('data-ffl-style', id);
        style.textContent = css;
        container.appendChild(style);

        if (root instanceof ShadowRoot) declareFontsOnDocument(style.sheet);
    });
}
