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

import { Outlet } from 'react-router-dom';

import { SessionExpired } from '../auth/SessionExpired';
import { t } from '../i18n/index';
import { ActingAsBanner } from './ActingAsBanner';
import { HostSlots } from './host-slots';
import { ScreenSwitchedOff } from './ScreenSwitchedOff';
import { ShellLoadingView } from './shell-loading-view';
import type { ShellContext } from './shell-context';
import { SyncWarning } from './sync-warning';
import { Tabs } from './tabs';
import { TourView } from './tour-view';
import { useTour } from './use-tour';
import { useWordpressShell } from './use-wordpress-shell';

export { licenseLoadFailure } from './license-load-failure';

type WordpressShellProps = {
    /** False for a host whose own tabs lead to each screen. */
    hasTabs?: boolean;
};

/** The shell around every screen: the acting-as banner, the sync warning, the nav tabs, the open screen in its panel (an extra tab's element draws its own) and the tour; or the expired, loading (the open screen's skeleton where it has one) or failed state in their place, the expired, failed and switched-off ones with the host's slots under them. */
export function WordpressShell({ hasTabs = true }: WordpressShellProps) {
    const { view, platform } = useWordpressShell();
    const tour = useTour(view, hasTabs);
    const className = hasTabs ? 'iframe-wrapper' : 'iframe-wrapper iframe-wrapper--bare';

    if (view.kind === 'expired') {
        return (
            <div className={className}>
                <SessionExpired />
                <HostSlots />
            </div>
        );
    }

    if (view.kind === 'loading') {
        return (
            <div className={className}>
                <ShellLoadingView screen={view.screen} />
            </div>
        );
    }

    if (view.kind === 'failed') {
        return (
            <div className={className}>
                <div className="notice notice-error">
                    <h2>{t('These screens could not load')}</h2>
                    <p>{view.message}</p>
                    <p style={{ marginTop: 8, color: 'var(--ffl-dim)' }}>
                        {t('Reload the page to try again. If it keeps happening, contact FFL Monkey support.')}
                    </p>
                </div>
                <HostSlots />
            </div>
        );
    }

    const { license, viewer, switchedOff, isSettingUp, isOwnWebsite, hasSyncWarning, extraTabs, isElementTab } = view;
    const isSyncWarningShown = hasTabs && !isSettingUp && hasSyncWarning;
    const context: ShellContext = { license, viewer, isSyncWarningShown };

    return (
        <div className={className} ref={tour.anchorRef}>
            {viewer.acting_as && (
                <ActingAsBanner actingAs={viewer.acting_as} store={license.name || license.domain || 'this store'} />
            )}

            {isSyncWarningShown && <SyncWarning licenseStatus={license.status} />}

            {hasTabs && !isSettingUp && (
                <Tabs product={license.product} isOwnWebsite={isOwnWebsite} onStartTour={tour.startFromTabs} extraTabs={extraTabs} />
            )}

            {isElementTab && switchedOff === null ? (
                <Outlet context={context} />
            ) : (
                <div className={hasTabs && isSettingUp ? 'tab-content tab-content--untabbed' : 'tab-content'}>
                    {switchedOff === null ? (
                        <Outlet context={context} />
                    ) : (
                        <>
                            <ScreenSwitchedOff reason={switchedOff} platform={platform} isOwnWebsite={isOwnWebsite} />
                            <HostSlots />
                        </>
                    )}
                </div>
            )}

            <TourView tour={tour} />
        </div>
    );
}
