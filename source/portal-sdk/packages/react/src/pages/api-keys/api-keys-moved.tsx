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

import { ApiKeysMovedView } from './api-keys-moved-view';
import { useAccountApiKeysUrl } from './use-account-api-keys-url';

/**
 * /data-feed/api-keys and /ffl-checkout/api-keys, and their `/new` pages: API keys are managed in the FFL Monkey account.
 *
 * The tabs are gone from both products; their addresses are not. A route id is never removed (`data-feed.api-keys`
 * and `ffl-checkout.api-keys` in routes.ts), because a bookmark, a link in an email and an older copy of these
 * screens outlive the tab. Each address opens this, with a button into the account's create page for this store, in
 * a new tab so the store's admin stays open. Nothing here calls the portal's API keys endpoints.
 *
 * @returns The screen.
 */
export function ApiKeysMoved() {
    const accountUrl = useAccountApiKeysUrl();

    return <ApiKeysMovedView accountUrl={accountUrl} />;
}
