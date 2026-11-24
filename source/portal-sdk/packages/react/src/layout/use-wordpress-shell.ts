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

import { useLocation } from 'react-router-dom';

import type { PortalExtraTab, PortalHost } from '../../../core/src/index';
import { useIndexScreen, type IndexView } from '../app/use-index-screen';
import { useSessionState } from '../auth/SessionState';
import { useHost } from '../host/context';
import { routeIdForPath } from '../lib/tab-sync';
import { useGetLicenseQuery, type PortalBootstrap, type PortalLicense, type PortalViewer } from '../pages/license/api';
import { isOwnWebsite } from '../pages/license/own-website';
import { extraTabFor, extraTabsFor } from './extra-tabs';
import { licenseLoadFailure } from './license-load-failure';
import { loadingScreenFor, type LoadingScreen } from './loading-screen';
import { switchedOffReason } from './switched-off-reason';
import { tabsFor } from './tab-definitions';

/** What the shell draws, decided in this order. */
export type ShellView =
    | { kind: 'expired' }
    | { kind: 'loading'; screen: LoadingScreen | null }
    | { kind: 'failed'; message: string }
    | {
          kind: 'ready';
          license: PortalLicense;
          viewer: PortalViewer;
          switchedOff: string | null;
          isSettingUp: boolean;
          isOwnWebsite: boolean;
          hasSyncWarning: boolean;
          /** The host's extra tabs this licence shows. */
          extraTabs: PortalExtraTab[];
          /** Whether the open screen is an extra tab's element, which draws its own panel. */
          isElementTab: boolean;
      };

/** The licence bootstrap query, as far as the shell reads it. */
type LicenseQuery = { currentData: PortalBootstrap | undefined; isLoading: boolean; isError: boolean; error: unknown };

/**
 * The shell's state: the session, the licence bootstrap, and whether the open screen is switched off for this copy.
 *
 * @returns The view to draw, and the host's platform.
 */
export function useWordpressShell(): { view: ShellView; platform: PortalHost['platform'] } {
    const { status: sessionStatus } = useSessionState();
    const { currentData, isLoading, isError, error } = useGetLicenseQuery();
    const { pathname } = useLocation();
    const { platform, navigation, extraTabs } = useHost();
    const indexView = useIndexScreen();
    const loadingScreen = loadingScreenFor(pathname, navigation.initial());
    const query = { currentData, isLoading, isError, error };

    return { view: shellView(sessionStatus === 'expired', query, pathname, indexView, { platform, extraTabs }, loadingScreen), platform };
}

/**
 * Whether the open screen is the first-run setup, which gets no tab bar over it.
 *
 * The index routes (`/` and `/dashboard`) draw the setup in place of Home while it is pending, and the tabs above
 * it offered nine screens that are empty until it is done, each a way off it. They come back when the setup is
 * finished or skipped. A link straight to another screen still opens under its tabs, and an operator acting as the
 * store keeps them: they came to look at a screen, and the setup is the merchant's to finish. Ported from main's
 * 406b0f7, which the full-page modal had made moot until the setup became part of the page.
 *
 * @param pathname The router's location.
 * @param indexView What the index draws, so the rule cannot drift from the index's own.
 * @param viewer Who is looking.
 * @returns Whether to leave the tabs out.
 */
function isSettingUp(pathname: string, indexView: IndexView, viewer: PortalViewer): boolean {
    const path = pathname.replace(/\/+$/, '') || '/';

    return indexView === 'onboarding' && (path === '/' || path === '/dashboard') && !viewer.acting_as;
}

/**
 * Whether the open screen gets the sync warning above its tabs: every Data Feed screen of a store except Settings, which shows its own verdict.
 *
 * @param license The licence.
 * @param pathname The router's location.
 * @param isWebsite Whether the licence is a store's own website, which has no store to sync.
 * @returns Whether to draw the warning when one applies.
 */
function hasSyncWarning(license: PortalLicense, pathname: string, isWebsite: boolean): boolean {
    const isSettings = pathname.startsWith('/data-feed/settings');

    return license.product === 'data_feed' && !isWebsite && !isSettings;
}

/**
 * Which of the shell's four states applies.
 *
 * @param isSessionExpired Whether the portal session has ended.
 * @param query The licence bootstrap query.
 * @param pathname The router's location, for the open screen's route id.
 * @param indexView What the index draws.
 * @param host The host's platform and its extra tabs.
 * @param loadingScreen The screen drawn in grey while the licence loads, or null.
 * @returns The view.
 */
function shellView(
    isSessionExpired: boolean,
    query: LicenseQuery,
    pathname: string,
    indexView: IndexView,
    host: Pick<PortalHost, 'platform' | 'extraTabs'>,
    loadingScreen: LoadingScreen | null,
): ShellView {
    if (isSessionExpired) return { kind: 'expired' };
    if (query.isLoading) return { kind: 'loading', screen: loadingScreen };
    if (query.isError || !query.currentData) return { kind: 'failed', message: licenseLoadFailure(query.error) };

    const { license, viewer } = query.currentData;
    const isWebsite = isOwnWebsite(host.platform, license.platform);
    const extraTabs = extraTabsFor(host.extraTabs, license.product, tabsFor(license.product, isWebsite));
    const route = routeIdForPath(pathname);

    return {
        kind: 'ready',
        license,
        viewer,
        switchedOff: switchedOffReason(license.screens, route),
        isSettingUp: isSettingUp(pathname, indexView, viewer),
        isOwnWebsite: isWebsite,
        hasSyncWarning: hasSyncWarning(license, pathname, isWebsite),
        extraTabs,
        isElementTab: extraTabFor(extraTabs, route) !== null,
    };
}
