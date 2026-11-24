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

import { HealthSharingView } from './health-sharing-view';
import { useHealthSharing } from './use-health-sharing';

/**
 * Whether the website shares its health report with FFL Monkey, under This store, where the host has the switch
 * (`PortalHost.healthSharing`).
 *
 * @returns The box, or nothing for a host without the switch.
 */
export function HealthSharing() {
    const sharing = useHealthSharing();

    if (sharing === null) return null;

    return (
        <HealthSharingView
            isOn={sharing.isOn}
            isPinned={sharing.isPinned}
            isSaving={sharing.isSaving}
            onChange={isOn => void sharing.setShared(isOn)}
        />
    );
}
