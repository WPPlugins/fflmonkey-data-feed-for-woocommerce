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
import { FastBoundRoutes } from './app/fastbound-routes';
import { PortalFrame } from './app/portal-frame';

/** FastBound's page for one Data Feed licence, in whichever host runs it, in the same frame as the merchant's other screens. */
export function FastBoundApp({ host }: { host: PortalHost }) {
    return (
        <PortalFrame host={host} router="memory">
            <FastBoundRoutes platform={host.platform} />
        </PortalFrame>
    );
}
