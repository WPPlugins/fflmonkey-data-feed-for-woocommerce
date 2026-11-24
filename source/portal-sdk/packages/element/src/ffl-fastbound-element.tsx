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
import { FastBoundApp } from '../../react/src/fastbound-app';
import { addCatalogPart } from '../../react/src/i18n/index';
import { FASTBOUND_CSS } from '../../react/src/pages/fastbound/fastbound-styles';
import { ScreensElement } from './screens-element';
import { stylesheetFor } from './stylesheet';

/** `<ffl-fastbound>`: the FastBound page in a shadow root inside a platform's own admin, configured as `<ffl-portal>` is, alone or as `<ffl-portal>`'s FastBound tab. Renders as soon as `portalHost` is set, always as one page with no tab bar. */
export class FflFastBoundElement extends ScreensElement {
    /**
     * The FastBound page.
     *
     * @param host The host the page runs in.
     * @returns The app.
     */
    protected screens(host: PortalHost) {
        return <FastBoundApp host={host} />;
    }

    /**
     * The screens' sheet with the FastBound page's own rules after it.
     *
     * @param platform The host's platform.
     * @returns The sheet.
     */
    protected stylesheet(platform: PortalHost['platform']): string {
        return `${stylesheetFor(platform)}\n${FASTBOUND_CSS}`;
    }
}

/**
 * The FastBound page's Spanish, fetched with the rest of the screens' only for an admin that reads Spanish.
 *
 * @returns The catalog.
 */
function loadSpanish() {
    return import('../../react/src/i18n/es/fastbound').then(module => module.FASTBOUND);
}

/** Defines `<ffl-fastbound>` once, however often it is called, with the page's own words for each language. */
export function defineFflFastBound(): void {
    addCatalogPart('es', loadSpanish);

    if (typeof customElements !== 'undefined' && !customElements.get('ffl-fastbound')) {
        customElements.define('ffl-fastbound', FflFastBoundElement);
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'ffl-fastbound': FflFastBoundElement;
    }
}
