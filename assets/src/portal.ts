/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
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

/**
 * Mounts the merchant's screens on this page: <ffl-portal> from @fflmonkey/portal-sdk, with this page's host.
 */
import '@fflmonkey/portal-sdk';

import { createWordPressHost, type PortalConfig } from './portal-host';

const mount = document.getElementById('ffl-portal-mount');
const rawConfig = mount?.getAttribute('data-ffl-portal');

if (mount && rawConfig) {
    const config = JSON.parse(rawConfig) as PortalConfig;

    // Out of the DOM once read: it carries the portal token.
    mount.removeAttribute('data-ffl-portal');

    const element = document.createElement('ffl-portal');

    if (config.chrome === 'none') element.setAttribute('chrome', 'none');

    element.portalHost = createWordPressHost(config);
    mount.appendChild(element);
}
