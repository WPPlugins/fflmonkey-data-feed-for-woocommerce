/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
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

import {
    HostUnavailableError,
    type NewStoreCategory,
    type PortalHost,
    type SalesReport,
    type StoreAction,
    type StoreActionResult,
    type StoreFacts,
    type StoreReadiness,
} from '@fflmonkey/portal-sdk/core';

/**
 * This page's PortalHost: what the merchant's screens ask of WordPress, answered by plain calls to this page.
 * The config is what NativePortal::config() printed on the mount element.
 */

export type PortalConfig = {
    apiBase: string;
    token: { token: string; expires_at: number };
    ajax: string;
    nonces: { token: string; connection: string; sales: string; catalogue?: string; productEdit?: string; readiness?: string; healthSharing?: string };
    actions: { token: string; connection: string; sales: string; catalogue?: string; productEdit?: string; readiness?: string; healthSharing?: string };
    facts: StoreFacts;
    can: string[];
    route: string;
    page: string;
    /** `none` for one screen with no tab bar, on a page of its own (Support). */
    chrome?: 'tabs' | 'none';
    /** What a support ticket opened on this page carries (SupportClient::facts). */
    support?: PortalHost['support'] | null;
    /** This page's own failure messages, in the store's language. */
    messages?: Partial<Record<HostMessage, string>>;
    /** The language WordPress shows this admin in, such as `es_MX`. */
    locale?: string;
    /** The tabs add-on plugins give the screens on this page (AddonHooks::extraTabs). */
    extraTabs?: ExtraTab[];
    /** Whether the website shares its health, and whether wp-config.php sets it (HealthSharingBridge::state). */
    healthSharing?: HealthSharingAnswer;
};

/** A tab whose screen is another plugin's element, as portal-sdk's `PortalExtraTab`. */
export type ExtraTab = { id: string; label: string; element: string; after?: string };

/** The website health switch's state, as portal-sdk's `HealthSharingState`. */
export type HealthSharingState = { isOn: boolean; isPinned: boolean };

/** The website health switch, as portal-sdk's `HealthSharing`. */
export type HealthSharing = { state(): HealthSharingState; save(isOn: boolean): Promise<HealthSharingState> };

/** The state as HealthSharingBridge prints and answers it. */
type HealthSharingAnswer = { is_on: boolean; is_pinned: boolean };

type HostMessage = 'signInAgain' | 'noAnswer' | 'salesFailed' | 'catalogueFailed';

/** A failure message from the config, or its key when the page sent none. */
function message(config: PortalConfig, key: HostMessage): string {
    return config.messages?.[key] || key;
}

/** Refresh this long before expiry: background tabs throttle timers to about a minute. */
const REFRESH_AHEAD_SECONDS = 120;

const ROUTE_PARAM = 'ffl_tab';

const QUERY_PARAM = 'ffl_query';

type AjaxAnswer<T> = { success: boolean; data?: T };

async function ajax<T>(config: PortalConfig, action: string, nonce: string, fields: Record<string, string> = {}): Promise<{ status: number; body: AjaxAnswer<T> | null }> {
    const form = new FormData();
    form.append('action', action);
    form.append('_ajax_nonce', nonce);
    for (const [key, value] of Object.entries(fields)) form.append(key, value);

    const response = await fetch(config.ajax, { method: 'POST', body: form, credentials: 'same-origin' });

    let body: AjaxAnswer<T> | null = null;
    try {
        body = (await response.json()) as AjaxAnswer<T>;
    } catch {
        body = null;
    }

    return { status: response.status, body };
}

/** The portal token, refreshed through `fflmonkey_feed_portal_token` when it is about to lapse. */
function tokenSource(config: PortalConfig, now: () => number) {
    let current = { token: config.token.token, expiresAt: config.token.expires_at };
    let inflight: Promise<{ token: string; expiresAt: number }> | null = null;

    const refresh = () => {
        inflight ??= ajax<{ token: string; expires_at: number }>(config, config.actions.token, config.nonces.token)
            .then(({ body }) => {
                const data = body?.success ? body.data : undefined;

                if (!data || typeof data.token !== 'string' || typeof data.expires_at !== 'number') {
                    throw new Error(message(config, 'signInAgain'));
                }

                current = { token: data.token, expiresAt: data.expires_at };

                return current;
            })
            .finally(() => {
                inflight = null;
            });

        return inflight;
    };

    return async (options?: { refresh?: boolean }) => {
        if (options?.refresh || current.expiresAt - now() <= REFRESH_AHEAD_SECONDS) {
            return refresh();
        }

        return current;
    };
}

/** `ffl_tab` and the screen's own query (`ffl_query`) in this page's address, and Back and Forward through them. */
function navigation(config: PortalConfig, hostWindow: Window): PortalHost['navigation'] {
    const hrefFor = (route: string, query?: string): string => {
        const url = new URL(config.page, hostWindow.location.href);
        if (route && route !== 'home') {
            url.searchParams.set(ROUTE_PARAM, route);
        } else {
            url.searchParams.delete(ROUTE_PARAM);
        }
        if (query) {
            url.searchParams.set(QUERY_PARAM, query);
        } else {
            url.searchParams.delete(QUERY_PARAM);
        }

        return url.toString();
    };

    const addressParam = (name: string): string | null => new URL(hostWindow.location.href).searchParams.get(name);

    // The screens put a screen's scroll back themselves on Back and Forward.
    hostWindow.history.scrollRestoration = 'manual';

    return {
        initial: () => config.route || null,
        initialQuery: () => addressParam(QUERY_PARAM) ?? '',
        moved: (route, mode, query) => {
            const next = hrefFor(route, query);

            if (next === hostWindow.location.href) return;

            if (mode === 'push') {
                hostWindow.history.pushState({ [ROUTE_PARAM]: route }, '', next);
            } else {
                hostWindow.history.replaceState({ [ROUTE_PARAM]: route }, '', next);
            }
        },
        back: () => hostWindow.history.back(),
        listen: onRoute => {
            const onPopState = () => onRoute(addressParam(ROUTE_PARAM) || 'home', addressParam(QUERY_PARAM) ?? '');
            hostWindow.addEventListener('popstate', onPopState);

            return () => hostWindow.removeEventListener('popstate', onPopState);
        },
        href: hrefFor,
    };
}

/** The connection panel's facts and actions, through `fflmonkey_feed_connection`. */
function store(config: PortalConfig, hostWindow: Window): NonNullable<PortalHost['store']> {
    let facts = config.facts;
    const listeners = new Set<() => void>();

    return {
        facts: () => facts,
        can: () => config.can,
        status: () => 'ready',
        subscribe: listener => {
            listeners.add(listener);

            return () => listeners.delete(listener);
        },
        run: async (action: StoreAction, options?: { confirm?: string }): Promise<StoreActionResult> => {
            type Outcome = { notice?: string; kind?: string; applied?: boolean; reload?: boolean; facts?: StoreFacts; message?: string };

            const fields: Record<string, string> = { do: action };
            if (options?.confirm) fields.confirm = options.confirm;

            // The handler the WP-native forms post to reads `_wpnonce`.
            const form = new FormData();
            form.append('action', config.actions.connection);
            form.append('_wpnonce', config.nonces.connection);
            for (const [key, value] of Object.entries(fields)) form.append(key, value);

            let body: AjaxAnswer<Outcome> | null = null;
            try {
                const response = await fetch(config.ajax, { method: 'POST', body: form, credentials: 'same-origin' });
                body = (await response.json()) as AjaxAnswer<Outcome>;
            } catch {
                return { ok: false, kind: 'error', notice: message(config, 'noAnswer') };
            }

            const data = body?.data ?? {};

            if (data.facts) {
                facts = data.facts;
                listeners.forEach(listener => listener());
            }

            if (data.reload) {
                // Disconnect and reconnect change what this page is built from.
                hostWindow.setTimeout(() => hostWindow.location.reload(), 600);
            }

            return {
                ok: body?.success === true && data.applied !== false,
                kind: data.kind ?? (body?.success ? 'info' : 'error'),
                notice: data.notice ?? data.message ?? '',
                facts: data.facts,
                reload: data.reload === true,
            };
        },
    };
}

/** The store's own sales of our products, through SalesBridge's `fflmonkey_feed_sales`. */
function sales(config: PortalConfig): NonNullable<PortalHost['sales']> {
    return {
        month: async (month: string): Promise<SalesReport> => {
            let answer: { status: number; body: AjaxAnswer<SalesReport & { message?: string }> | null };
            try {
                answer = await ajax<SalesReport & { message?: string }>(config, config.actions.sales, config.nonces.sales, { month });
            } catch {
                throw new HostUnavailableError();
            }

            if (answer.body?.success && answer.body.data) {
                return answer.body.data;
            }

            // 503: WooCommerce is missing its order API, so the store cannot answer at all.
            if (answer.status === 503) {
                throw new HostUnavailableError();
            }

            throw new Error(answer.body?.data?.message ?? message(config, 'salesFailed'));
        },
    };
}

/** The store's own catalogue, through CatalogueBridge's `fflmonkey_feed_catalogue`; absent when the page was not given its nonce. */
function categories(config: PortalConfig): PortalHost['categories'] {
    const action = config.actions.catalogue;
    const nonce = config.nonces.catalogue;

    if (!action || !nonce) return undefined;

    const call = async <T>(operation: string, fields: Record<string, string> = {}): Promise<T> => {
        let answer: { status: number; body: AjaxAnswer<T & { message?: string }> | null };
        try {
            answer = await ajax<T & { message?: string }>(config, action, nonce, { do: operation, ...fields });
        } catch {
            throw new HostUnavailableError();
        }

        if (answer.body?.success && answer.body.data) return answer.body.data;

        throw new Error(answer.body?.data?.message ?? message(config, 'catalogueFailed'));
    };

    /** Repeats a batched removal until nothing is left, adding up how many went. */
    const drain = async (operation: string, field: 'trashed' | 'deleted'): Promise<number> => {
        let total = 0;

        for (;;) {
            const batch = await call<Record<'trashed' | 'deleted' | 'remaining', number>>(operation);
            total += batch[field] ?? 0;

            if (!batch.remaining || !batch[field]) return total;
        }
    };

    return {
        ownProductCount: async () => (await call<{ own_products: number }>('count')).own_products,
        create: async (list: readonly NewStoreCategory[]) => (await call<{ ids: Record<string, string> }>('create', { categories: JSON.stringify(list) })).ids,
        trashOwnProducts: () => drain('trash_products', 'trashed'),
        deleteOwnCategories: () => drain('delete_categories', 'deleted'),
    };
}

/** Where a product opens in WordPress, through ProductEditLink's `fflmonkey_feed_product_edit_link`; absent when the page was not given its nonce. */
function products(config: PortalConfig): PortalHost['products'] {
    const action = config.actions.productEdit;
    const nonce = config.nonces.productEdit;

    if (!action || !nonce) return undefined;

    const knownUrls = new Map<number, string>();

    return {
        edit: async (productId: number): Promise<string | null> => {
            const known = knownUrls.get(productId);
            if (known !== undefined) return known;

            const answer = await ajax<{ url: string | null }>(config, action, nonce, { product: String(productId) });
            const url = answer.body?.success && typeof answer.body.data?.url === 'string' ? answer.body.data.url : null;

            if (url !== null) knownUrls.set(productId, url);

            return url;
        },
    };
}

/** What the store has that lets it sell, through ReadinessBridge's `fflmonkey_feed_readiness`; absent when the page was not given its nonce. */
function readiness(config: PortalConfig): PortalHost['readiness'] {
    const action = config.actions.readiness;
    const nonce = config.nonces.readiness;

    if (!action || !nonce) return undefined;

    return {
        read: async (): Promise<StoreReadiness> => {
            const answer = await ajax<StoreReadiness>(config, action, nonce);

            if (answer.body?.success && answer.body.data) return answer.body.data;

            throw new HostUnavailableError();
        },
    };
}

/** The website health switch, through HealthSharingBridge's `fflmonkey_feed_health_sharing`; absent when the page was not given its nonce or its state. */
function healthSharing(config: PortalConfig): HealthSharing | undefined {
    const action = config.actions.healthSharing;
    const nonce = config.nonces.healthSharing;
    const printed = config.healthSharing;

    if (!action || !nonce || !printed) return undefined;

    const stateOf = (answer: HealthSharingAnswer): HealthSharingState => ({ isOn: answer.is_on === true, isPinned: answer.is_pinned === true });
    let current = stateOf(printed);

    return {
        state: () => current,
        save: async (isOn: boolean): Promise<HealthSharingState> => {
            let answer: { status: number; body: AjaxAnswer<HealthSharingAnswer & { message?: string }> | null };
            try {
                answer = await ajax<HealthSharingAnswer & { message?: string }>(config, action, nonce, { share: isOn ? 'yes' : 'no' });
            } catch {
                throw new HostUnavailableError();
            }

            if (!answer.body?.success || !answer.body.data) {
                throw new Error(answer.body?.data?.message ?? message(config, 'noAnswer'));
            }

            current = stateOf(answer.body.data);

            return current;
        },
    };
}

/** The parameter a link from elsewhere opens this page with, to start the tour. */
const TOUR_PARAM = 'ffl_tour';

/** What the tour reads from wp-admin around the screens: the Products menu, and the link beside Support. */
function tour(hostWindow: Window): NonNullable<PortalHost['tour']> {
    return {
        target: key => (key === 'products' ? hostWindow.document.querySelector('#menu-posts-product > a') : null),
        startLink: () => hostWindow.document.querySelector<HTMLElement>('[data-fflmonkey-tour]'),
        takeRequest: () => {
            const url = new URL(hostWindow.location.href);

            if (url.searchParams.get(TOUR_PARAM) !== '1') return false;

            url.searchParams.delete(TOUR_PARAM);
            hostWindow.history.replaceState(hostWindow.history.state, '', url.toString());

            return true;
        },
    };
}

/** The host for this page: the token, the route in the address, the connection panel, the sales report, the store's own catalogue, where its products open, what it has to sell with, the website health switch, the tour and the add-ons' tabs. */
export function createWordPressHost(config: PortalConfig, hostWindow: Window = window, now: () => number = () => Math.floor(Date.now() / 1000)): PortalHost {
    // PortalHost has `extraTabs` and `healthSharing` from portal-sdk 0.20.0.
    const host: PortalHost & { extraTabs?: readonly ExtraTab[]; healthSharing?: HealthSharing } = {
        platform: 'woocommerce',
        locale: config.locale,
        apiBase: config.apiBase,
        auth: {
            token: tokenSource(config, now),
            // Only a reload, which runs the licence-key exchange again, can sign the screens back in.
            lost: () => {},
        },
        navigation: navigation(config, hostWindow),
        store: store(config, hostWindow),
        sales: sales(config),
        categories: categories(config),
        products: products(config),
        readiness: readiness(config),
        healthSharing: healthSharing(config),
        tour: tour(hostWindow),
        support: config.support ?? undefined,
        extraTabs: config.extraTabs?.length ? config.extraTabs : undefined,
    };

    return host;
}
