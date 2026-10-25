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
import { PORTAL_CSS, THEME_CSS } from '../../react/src/styles/index';

/**
 * The screens' stylesheet for a platform, fit for a shadow root.
 *
 * @param platform The host's platform.
 * @returns The base sheet, with the platform's delta for BigCommerce and Magento; WooCommerce and a store's own website wear the base alone.
 */
export function stylesheetFor(platform: PortalHost['platform']): string {
    const platformDelta = platform === 'bigcommerce' || platform === 'magento' ? THEME_CSS[platform] : '';

    return `${PORTAL_CSS}\n${platformDelta}`;
}

/**
 * Attaches a stylesheet to a shadow root: a constructed sheet where the browser has them, a `<style>` where it does not.
 *
 * @param shadowRoot The root.
 * @param css The sheet's text.
 */
export function adoptStylesheet(shadowRoot: ShadowRoot, css: string): void {
    if ('adoptedStyleSheets' in shadowRoot && typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        shadowRoot.adoptedStyleSheets = [...shadowRoot.adoptedStyleSheets, sheet];

        return;
    }

    const styleElement = document.createElement('style');
    styleElement.textContent = css;
    shadowRoot.appendChild(styleElement);
}
