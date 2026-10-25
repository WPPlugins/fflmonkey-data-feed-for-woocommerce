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

import type { PortalLicense } from '../pages/license/api';
import type { SyncWarning as SyncWarningModel } from './sync-warning-model';
import { SyncWarningView } from './sync-warning-view';
import { useSyncWarning, useSyncWarningActions } from './use-sync-warning';

type SyncWarningProps = {
    licenseStatus: PortalLicense['status'];
};

/** The card above the Data Feed tabs when prices and stock are not reaching the store; nothing when they are. */
export function SyncWarning({ licenseStatus }: SyncWarningProps) {
    const warning = useSyncWarning(licenseStatus);

    if (warning === null) return null;

    return <SyncWarningCard warning={warning} />;
}

/** The card with its buttons, mounted only while there is a warning to act on. */
function SyncWarningCard({ warning }: { warning: SyncWarningModel }) {
    const actions = useSyncWarningActions();

    return (
        <SyncWarningView
            warning={warning}
            isTestable={actions.isTestable}
            isWorking={actions.isWorking}
            onResume={actions.resumeUpdates}
            onCheckConnection={actions.checkConnection}
        />
    );
}
