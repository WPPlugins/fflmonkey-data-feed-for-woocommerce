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
import { SupportInAccountView } from './support-in-account-view';

/**
 * /data-feed/support and /ffl-checkout/support when the FFL Monkey account runs these screens (platform `custom`).
 *
 * The account has its own Support page, for every store the person runs, and opening a ticket here with the
 * account's token is refused (`support_in_account`). The account is on the backend's origin, which is what the host
 * gives the screens as their API base.
 *
 * @returns The screen.
 */
export function SupportInAccount() {
    const { apiBase } = useHost();

    return <SupportInAccountView accountUrl={`${apiBase.replace(/\/+$/, '')}/dashboard/support`} />;
}
