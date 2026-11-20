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

import type { MouseEvent } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';
import { explainFailure, failureCode } from '../../lib/request-failure';

import { useRequestAccountSignInLinkMutation, type AccountSignInDestination } from './billing-api';

/** The account page the link opens. */
export const ACCOUNT_BILLING_PATH = '/dashboard/billing';

/** An account page a link lands on: the page asked of the server, and its plain address. */
export type AccountPage = {
    destination: AccountSignInDestination;
    /** Where the tab goes when it is not signed in for. */
    href: string;
};

/** The refusals that leave the tab on the account's sign-in page, which asks for the sign-in itself. */
const SIGN_IN_PAGE_REFUSALS: ReadonlySet<string> = new Set(['no_account_user', 'operator_cannot_sign_in']);

export type AccountSignInLink = {
    /** The account page's plain address: where the link goes when it is not signed in for. */
    href: string;
    /** Opens the account in a new tab, signed in; a click with a modifier key is left to the browser. */
    openSignedIn: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * The account's billing page, which "Invoices and other licences" opens.
 *
 * @param apiBase The backend's address.
 * @returns The page.
 */
export function accountBillingPage(apiBase: string): AccountPage {
    return { destination: 'billing', href: `${apiBase}${ACCOUNT_BILLING_PATH}` };
}

/**
 * Opens an account page signed in, through a single-use link the server mints; billing unless the caller names another.
 *
 * @param apiBase The backend's address.
 * @param isOwnWebsite Whether the screens run inside the account itself, where the person is signed in already.
 * @param page The account page to land on, and its plain address.
 * @returns The link's address and its click handler.
 */
export function useAccountSignInLink(apiBase: string, isOwnWebsite: boolean, page: AccountPage = accountBillingPage(apiBase)): AccountSignInLink {
    const [requestSignInLink] = useRequestAccountSignInLinkMutation();
    const { destination, href } = page;

    const openSignedIn = (event: MouseEvent<HTMLAnchorElement>) => {
        if (isOwnWebsite || isModifiedClick(event)) return;

        const tab = openBlankTab();
        if (tab === null) return;

        event.preventDefault();
        void requestSignInLink({ destination })
            .unwrap()
            .then(answer => sendTab(tab, onBackend(answer.url, apiBase)))
            .catch((failure: unknown) => {
                sendTab(tab, href);
                if (SIGN_IN_PAGE_REFUSALS.has(failureCode(failure) ?? '')) return;

                toast.error(explainFailure(failure, t('Could not sign you in to your account automatically')));
            });
    };

    return { href, openSignedIn };
}

/**
 * The address the server answered, when it is on the backend the screens talk to.
 *
 * @param url The address answered.
 * @param apiBase The backend's address, or empty for the page's own origin.
 * @returns The address.
 * @throws Error When the address is anywhere else.
 */
function onBackend(url: string, apiBase: string): string {
    const base = (apiBase === '' ? window.location.origin : apiBase).replace(/\/+$/, '');

    if (!url.startsWith(`${base}/`)) throw new Error('The sign-in link is not on FFL Monkey.');

    return url;
}

/**
 * Whether a click asks the browser for something of its own: a new window, a background tab, a download.
 *
 * @param event The click.
 * @returns True for any button but the main one, or a modifier key held.
 */
function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
    return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/**
 * A blank tab opened while the click still counts as the person's own, cut off from this page.
 *
 * @returns The tab, or null when the browser refused to open one.
 */
function openBlankTab(): Window | null {
    const tab = window.open('', '_blank');

    if (tab !== null) tab.opener = null;

    return tab;
}

/**
 * Sends the opened tab to an address.
 *
 * @param tab The tab.
 * @param url Where it goes.
 */
function sendTab(tab: Window, url: string): void {
    tab.location.href = url;
}
