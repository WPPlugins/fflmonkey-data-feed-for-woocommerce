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

import type { PortalHost } from '../../core/src/index';
import { PortalApp } from '../../react/src/App';
import { ScreensElement, type Chrome } from './screens-element';

/** `<ffl-portal>`: the merchant's screens in a shadow root inside a platform's own admin. Renders as soon as `portalHost` is set; `chrome="none"` shows one screen with no tab bar. */
export class FflPortalElement extends ScreensElement {
    /** The `<slot>` names the screens render, so a host moves into the element only markup one of them shows. */
    static readonly slots: readonly string[] = ['store', 'leave', 'tab-end'];

    /**
     * Every screen, under the tab bar or with none.
     *
     * @param host The host the screens run in.
     * @param chrome `none` for one screen under a host page's own tabs.
     * @returns The app.
     */
    protected screens(host: PortalHost, chrome: Chrome) {
        return <PortalApp host={host} router="memory" chrome={chrome} />;
    }
}

/** Defines `<ffl-portal>` once, however often it is called. */
export function defineFflPortal(): void {
    if (typeof customElements !== 'undefined' && !customElements.get('ffl-portal')) {
        customElements.define('ffl-portal', FflPortalElement);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'ffl-portal': FflPortalElement;
    }
}
