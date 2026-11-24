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

import createCache, { type EmotionCache } from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { StrictMode, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { currentLanguage, type PortalHost } from '../../core/src/index';
import { applyLanguage, loadLanguage } from '../../react/src/i18n/index';
import { adoptStylesheet, stylesheetFor } from './stylesheet';
import { keepSelectTapsInside } from './select-taps';

/** How the screens sit in the host's page: under their own tab bar, or one screen under the host's own tabs. */
export type Chrome = 'tabs' | 'none';

/** An element that renders screens in a shadow root inside a platform's own admin, as soon as `portalHost` is set. */
export abstract class ScreensElement extends HTMLElement {
    static observedAttributes = ['chrome'];

    #portalHost: PortalHost | null = null;
    #root: Root | null = null;
    #mountPoint: HTMLDivElement | null = null;
    #emotionCache: EmotionCache | null = null;

    /** The host the screens run in, assignable before or after the element is connected. */
    get portalHost(): PortalHost | null {
        return this.#portalHost;
    }

    set portalHost(host: PortalHost | null) {
        this.#portalHost = host;

        if (this.isConnected) this.#render();
    }

    connectedCallback(): void {
        this.#render();
    }

    attributeChangedCallback(): void {
        if (this.isConnected) this.#render();
    }

    /** Unmounts on the next microtask, so an element moved in the DOM keeps its app. */
    disconnectedCallback(): void {
        queueMicrotask(() => {
            if (this.isConnected) return;

            this.#root?.unmount();
            this.#root = null;
        });
    }

    /**
     * The screens this element shows.
     *
     * @param host The host the screens run in.
     * @param chrome The element's `chrome`: `none` for one screen under a host page's own tabs.
     * @returns The app to render.
     */
    protected abstract screens(host: PortalHost, chrome: Chrome): ReactNode;

    /**
     * The stylesheet this element's shadow root wears.
     *
     * @param platform The host's platform.
     * @returns The screens' sheet for the platform.
     */
    protected stylesheet(platform: PortalHost['platform']): string {
        return stylesheetFor(platform);
    }

    /** Renders the screens into the shadow root in the host's language, fetching that language first when it has to. */
    #render(): void {
        const host = this.#portalHost;

        if (!host) return;

        if (!applyLanguage(host.locale)) {
            void loadLanguage(host.locale).then(() => {
                if (this.#portalHost === host && this.isConnected) this.#render();
            });

            return;
        }

        const shadowRoot = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
        const mountPoint = this.#mountPoint ?? this.#prepare(shadowRoot, host.platform);

        mountPoint.lang = currentLanguage();
        this.#root ??= createRoot(mountPoint);
        this.#root.render(
            <StrictMode>
                <CacheProvider value={this.#emotionCache as EmotionCache}>
                    {this.screens(host, this.getAttribute('chrome') === 'none' ? 'none' : 'tabs')}
                </CacheProvider>
            </StrictMode>,
        );
    }

    /**
     * Once: the stylesheet, the mount point and the emotion cache, all inside the shadow root.
     *
     * @param shadowRoot The element's shadow root.
     * @param platform The host's platform, which picks the stylesheet.
     * @returns The mount point the React root renders into.
     */
    #prepare(shadowRoot: ShadowRoot, platform: PortalHost['platform']): HTMLDivElement {
        adoptStylesheet(shadowRoot, this.stylesheet(platform));
        keepSelectTapsInside(shadowRoot);

        const mountPoint = document.createElement('div');
        mountPoint.className = 'ffl-portal-root';
        shadowRoot.appendChild(mountPoint);

        this.#mountPoint = mountPoint;
        this.#emotionCache = createCache({ key: 'ffl', container: shadowRoot, prepend: true });

        return mountPoint;
    }
}
