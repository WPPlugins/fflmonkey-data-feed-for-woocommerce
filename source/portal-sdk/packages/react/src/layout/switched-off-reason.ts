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

import type { PortalHost } from '../../../core/src/index';
import { t } from '../i18n/index';

/**
 * The reason the backend gave for this copy not to open a screen, read from `license.screens`.
 *
 * @param screens The map of route id to reason, in whatever shape the backend sent.
 * @param route The route id, with its record id where there is one.
 * @returns The reason for the route or for its screen, or null when the screen is on.
 */
export function switchedOffReason(screens: unknown, route: string): string | null {
    if (!screens || typeof screens !== 'object' || Array.isArray(screens)) return null;

    const reasons = screens as Record<string, unknown>;
    const screen = route.replace(/\.[0-9]+$/, '');

    for (const id of [route, screen]) {
        const reason = reasons[id];

        if (typeof reason === 'string' && reason !== '') return reason;
    }

    return null;
}

/**
 * Where the merchant updates the plugin on this platform.
 *
 * @param platform The host's platform.
 * @returns The place, for a sentence.
 */
export function updatePlaceFor(platform: PortalHost['platform']): string {
    return platform === 'woocommerce' ? t('Plugins in your WordPress admin') : t('your store admin');
}
