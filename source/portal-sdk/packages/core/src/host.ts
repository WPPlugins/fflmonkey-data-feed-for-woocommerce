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

import { t } from './i18n';

/** The platforms whose admin can host the screens, and `custom`: a store's own website, with no plugin, whose screens the FFL Monkey account hosts. */
export type Platform = 'woocommerce' | 'bigcommerce' | 'magento' | 'custom';

/** A portal token and when it lapses, in unix seconds. */
export type PortalToken = { token: string; expiresAt: number };

/** Where on an order's page to open it: the FFL transfer box, or that box with the dealer's email field focused. */
export type OrderPlace = 'transfer' | 'dealer_email';

/** What the platform gives the screens: the one object a host implements. A member is optional where a host may have nothing to offer. */
export interface PortalHost {
    /** Picks the theme layer and the platform's wording. */
    platform: Platform;

    /** The merchant's language, as a locale such as `es_MX` or `es-ES`. Absent, or one the screens do not speak, reads English. */
    locale?: string;

    /** Where the API lives, e.g. `https://backend.fflmonkey.com`. No trailing slash needed. */
    apiBase: string;

    /** The merchant's credential. Absent, the same-origin cookie signs the hosted shell in. */
    auth?: {
        /** A portal token. With `refresh`, a new one even if the current one has time left. */
        token(options?: { refresh?: boolean }): Promise<PortalToken>;
        /** A refreshed token was refused as well: the session cannot be recovered here. */
        lost?(): void;
    };

    /**
     * The host's own history, in the route ids of `routes.ts`. A query is the screen's own query string without its `?`, such
     * as a list's filters (`page=3&search=glock`); a host that keeps it gives it back with its route, and one that does not
     * ignores it.
     */
    navigation: {
        /** The route id the page opened on (`ffl_tab` in WordPress), or null for Home. */
        initial(): string | null;
        /** The query the page opened with for that route (`ffl_query` in WordPress), or an empty string for none. */
        initialQuery?(): string;
        /** The screens moved: `push` for a new screen, `replace` for a filter change. The query is absent when the screen has none. */
        moved(route: string, mode: 'push' | 'replace', query?: string): void;
        /**
         * The screens stepped back one entry in their own history, to the screen before: step back one entry in the host's own
         * history too, rather than writing one. Only a host whose history follows the screens' in-memory one offers it; without
         * it the step is reported through `moved` as a `replace`.
         */
        back?(): void;
        /** Back and forward in the host's own history, with the query kept for that entry (empty for none) where the host keeps one. Returns an unsubscribe. */
        listen(onRoute: (route: string, query?: string) => void): () => void;
        /** A real URL for a route and its query, so a link opened in a new tab lands correctly. Null when the host has none. */
        href(route: string, query?: string): string | null;
        /** Opens another screen around this one without loading the page: offered to an extra tab's element (`extraTabs`) only. */
        open?(route: string, query?: string): void;
    };

    /** The store's own facts and actions, answered locally. Absent when the host has no store. */
    store?: {
        /** The facts as the host holds them, or null while it is still waiting for them. */
        facts(): StoreFacts | null;
        /** The actions the host is willing to run. */
        can(): readonly string[];
        /** Whether the facts are still coming, there, or never coming. */
        status(): 'waiting' | 'ready' | 'unavailable';
        /** Called whenever facts, can or status change. Returns an unsubscribe. */
        subscribe(onChange: () => void): () => void;
        /** Runs one action, with the typed word where the action asks for one. */
        run(action: StoreAction, options?: { confirm?: string }): Promise<StoreActionResult>;
    };

    /** The store's own sales. Rejects with `HostUnavailableError` when the store cannot answer at all. */
    sales?: {
        /** The report for one month, `YYYY-MM`. */
        month(month: string): Promise<SalesReport>;
    };

    /** What the store has that lets it sell, read locally. Absent where the host has nothing to say; a fact it cannot read is absent from the answer. */
    readiness?: {
        /** The facts now. Rejects when the store does not answer. */
        read(): Promise<StoreReadiness>;
    };

    /** Whether the website shares its health report with FFL Monkey, and the switch that changes it. Absent where the host has no such switch: Settings then shows none. */
    healthSharing?: HealthSharing;

    /** What the tour needs from the page around the screens. Absent where the host has none of it: the tour then keeps to the screens' own tabs and draws its own link. */
    tour?: StoreTour;

    /** Links into the platform's own orders. Absent where the host has no orders screen to open. */
    orders?: {
        /** The order's page in the platform's admin, by the order's id, opened at the place named, or null when it has none. A host that ignores the place opens the page at its top. */
        edit(orderId: number, place?: OrderPlace): string | null;
        /** The platform's list of orders whose FFL transfer has shipped, or null when it has none. */
        shipped(): string | null;
    };

    /** Links into the platform's own products. Absent where the host has no product screen to open. */
    products?: {
        /** The product's page in the platform's admin, by FFL Monkey's product id, or null when the store does not have it or the person may not edit it. */
        edit(productId: number): Promise<string | null>;
    };

    /** The store's own categories and products, changed at the merchant's request. Absent where the host cannot change them. */
    categories?: StoreCatalogue;

    /** The page reports its title, for the browser tab where the host owns one. */
    title?(title: string): void;

    /** Who is writing and what the store runs, sent with a ticket opened on the Support screen. */
    support?: SupportFacts;

    /** Tabs another bundle supplies, each drawn in the screens' tab bar and showing that bundle's element when open. Absent for none. */
    extraTabs?: readonly PortalExtraTab[];
}

/**
 * A tab whose screen is another bundle's custom element, which the screens show by its tag alone, never importing it:
 * the element gets this host, opened on the tab's route, and `chrome="none"`.
 */
export type PortalExtraTab = {
    /** The tab's route id from `routes.ts`, one with no screen of its own, such as `data-feed.fastbound`. */
    id: string;
    /** The tab's label, in the merchant's language. */
    label: string;
    /** The element's tag, such as `ffl-fastbound`, defined by the bundle that supplies it. */
    element: string;
    /** The route id of the tab it follows; absent, or not a tab the licence shows, the tab goes last. */
    after?: string;
};

/** What a new support ticket carries about its writer and the store. Never a secret. */
export type SupportFacts = {
    /** The signed-in person: where our answers are emailed. */
    contact?: { name: string; email: string };
    /** This plugin's version. */
    pluginVersion?: string;
    /** The platform's version (WordPress). */
    platformVersion?: string;
    /** What the store runs. */
    environment?: { woocommerce?: string; php?: string; siteUrl?: string };
};

/** One category to make in the store, under one of its own or under another new one made in the same call. */
export type NewStoreCategory = {
    /** The screen's own name for it, which the answer maps to the store's id. */
    key: string;
    name: string;
    /** The store category it goes under, or null. */
    parent: string | null;
    /** A new category earlier in the same list that it goes under, or null. */
    parentKey: string | null;
};

/** What the Categories screen asks of the store itself. Each call reports the store's categories to FFL Monkey before it resolves. */
export type StoreCatalogue = {
    /** How many products in the store are the merchant's own, not FFL Monkey's. */
    ownProductCount(): Promise<number>;
    /** Makes these categories, each parent before its children. Resolves to each one's store id by its key. */
    create(categories: readonly NewStoreCategory[]): Promise<Record<string, string>>;
    /** Moves the merchant's own products to the trash. Resolves to how many went. */
    trashOwnProducts(): Promise<number>;
    /** Deletes the merchant's own categories, keeping FFL Monkey's and the default one. Resolves to how many went. */
    deleteOwnCategories(): Promise<number>;
};

/** The host cannot answer this at all, as opposed to answering and failing. */
export class HostUnavailableError extends Error {
    /**
     * @param message What was not answered, in words a screen can show.
     */
    constructor(message = t('The store did not answer.')) {
        super(message);
        this.name = 'HostUnavailableError';
    }
}

/** The nine actions a store can run on itself. */
export type StoreAction =
    | 'test'
    | 'heartbeat'
    | 'start'
    | 'pause'
    | 'resume'
    | 'reset'
    | 'reconnect'
    | 'disconnect'
    | 'teardown';

/** How the store asked for the notice to be styled. Separate from `ok`: neither is inferred from the other. */
export type NoticeKind = 'success' | 'info' | 'warning' | 'error' | (string & {});

/** What a store action answered. */
export type StoreActionResult = {
    /** Whether the action took effect. */
    ok: boolean;
    /** How the notice is styled. */
    kind: NoticeKind | string;
    /** The notice to show. */
    notice: string;
    /** The facts after the action, when the store sends them. */
    facts?: StoreFacts;
    /** The action changed what the page is built from (disconnect, reconnect): reload it. */
    reload?: boolean;
};

/** The store's first import, as the store reports it. */
export type StoreSyncFacts = {
    status: string;
    imported: number;
    total: number;
    last_page_at: string | null;
    last_error: string | null;
    stalled: boolean;
    has_started: boolean;
    is_running: boolean;
    is_complete: boolean;
    can_resume: boolean;
    /** When the import started, zoneless UTC as the plugin writes it or with a zone. Absent from older plugins. */
    started_at?: string | null;
};

/** The store's connection facts. No secret is ever a value here: keys are reported present or absent. */
export type StoreFacts = {
    connected: boolean;
    /** The licence's name, which is the store's address: licences are named after their domain. */
    store_name: string;
    /** The site's own title, to greet the store by. Absent from older plugins. */
    site_name?: string;
    license_status: string;
    domain: string;
    backend: string;
    license_key_set: boolean;
    license_key_pinned: boolean;
    license_id: string;
    webhook_secret_set: boolean;
    inbox_url: string;
    can_call_backend: boolean;
    sync: StoreSyncFacts;
    /** The merchant removed the catalogue and has not brought it back: nothing imports by itself. Absent from older plugins. */
    catalogue_removed?: boolean;
};

/**
 * What a store has that lets it sell, as its platform says. Nothing here leaves the store. Every member is optional: one
 * the platform cannot read, or an older host does not send, is absent, and the screens show nothing for it.
 */
export type StoreReadiness = {
    /** The products published in the store, counted now. */
    products_published?: number;
    /** The platform's own list of products. */
    products_url?: string;
    /** The payment methods switched on, and where they are set up. */
    payments?: { enabled: number; url: string };
    /** The shipping zones or methods set up, and where. */
    shipping?: { count: number; url: string };
    /** Whether the store hides behind WooCommerce's Coming soon, and where that is changed. Absent on a platform with no such mode. */
    coming_soon?: { is_on: boolean; url: string };
    /** FFL Checkout on this store, and where to add it or finish setting it up. */
    ffl_checkout?: { is_installed: boolean; is_connected: boolean; url: string };
    /** FFL Checkout's own view: whether a buyer can be shown the dealer picker. */
    picker_is_live?: boolean;
    /** The products marked as needing a dealer. Absent where the store decides that some other way. */
    dealer_products?: number;
    /** Whether the store has ever had a firearm order. */
    has_firearm_orders?: boolean;
    /** The store's own front page, to try the checkout from. */
    shop_url?: string;
};

/** Whether the website shares its health report with FFL Monkey. */
export type HealthSharingState = {
    /** Whether the report is shared. */
    isOn: boolean;
    /** Whether the website's own configuration file sets it, so the screens cannot change it. */
    isPinned: boolean;
};

/** The website's switch for sharing its health report, kept by the host. */
export type HealthSharing = {
    /** The state as the page was given it, or as the last save answered. */
    state(): HealthSharingState;
    /** Turns sharing on or off. Resolves to the state the store answered; rejects when it refused or did not answer. */
    save(isOn: boolean): Promise<HealthSharingState>;
};

/** The page around the screens, as the tour reads it. */
export type StoreTour = {
    /** The platform's own element for a step, by the step's key: a tab of the host's own, or `products`, its products menu. Null when the page has none. */
    target(key: string): Element | null;
    /** The platform's own "Take the tour" link beside its Support, which the screens reveal and start the tour from. */
    startLink?(): HTMLElement | null;
    /** Whether this page was opened to start the tour; answers true once, for a link from a page with no screens on it. */
    takeRequest?(): boolean;
};

/** One US state's orders and sales. */
export type SalesState = { code: string; name: string; orders: number; sales: number };

/** One department's sales. `cost` is set against `cost_sales` only: lines with no cost on file are left out of the margin. */
export type SalesDepartment = { name: string; orders: number; sales: number; cost: number | null; cost_sales: number };

/** One of the best-selling products. */
export type SalesTop = { name: string; units: number; sales: number };

/** The store's own sales of our products for one month, which the backend never sees. */
export type SalesReport = {
    /** `YYYY-MM` */
    month: string;
    days_in_month: number;
    /** Last day counted: today for the current month, else the last day. */
    through: number;
    currency: string;
    total: number;
    orders: number;
    units: number;
    /** Sum of known costs, or null when no sold product carried one. */
    cost: number | null;
    /** The sales those costs belong to; margin is (cost_sales - cost) / cost_sales. */
    cost_sales: number;
    /** One figure per day, 1..through. */
    daily: number[];
    states: SalesState[];
    departments: SalesDepartment[];
    top: SalesTop[];
    /** The month before, for comparison, or null when there is none. */
    previous: {
        month: string;
        total: number;
        /** The previous month over the same days, for a month still running. */
        same_days_total: number;
        departments: { name: string; sales: number }[];
    } | null;
    /** The earliest month with a sale of ours, so the picker knows where to stop. */
    first_month: string | null;
};
