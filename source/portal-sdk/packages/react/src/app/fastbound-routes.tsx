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

import { Navigate, Route, Routes } from 'react-router-dom';

import type { PortalHost } from '../../../core/src/index';
import { FastBound } from '../pages/fastbound/page';
import { ShellFor } from './shell-for';

/** The FastBound page's address inside the screens. */
const FASTBOUND_PATH = '/data-feed/fastbound';

/** FastBound's route table: its one page under the platform's shell with no tab bar, and every other path sent to it. */
export function FastBoundRoutes({ platform }: { platform: PortalHost['platform'] }) {
    return (
        <Routes>
            <Route element={<ShellFor platform={platform} hasTabs={false} />}>
                <Route path={FASTBOUND_PATH} element={<FastBound />} />
                <Route path="*" element={<Navigate to={FASTBOUND_PATH} replace />} />
            </Route>
        </Routes>
    );
}
