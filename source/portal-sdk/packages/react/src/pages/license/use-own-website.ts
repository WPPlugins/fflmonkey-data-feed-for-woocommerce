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

import { useHost } from '../../host/context';
import { useAppSelector } from '../../redux/hooks';
import { selectLicense } from './api';
import { isOwnWebsite } from './own-website';

/**
 * Whether the screens are open for a store's own website: a read of the licence the shell has loaded, never a request.
 *
 * @returns Whether the host or the licence is `custom`.
 */
export function useOwnWebsite(): boolean {
    const { platform } = useHost();
    const license = useAppSelector(selectLicense);

    return isOwnWebsite(platform, license.data?.license?.platform);
}
