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

import type { PortalHost } from '../../../../core/src/index';

import { msg, t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/* What the Categories setup and the onboarding step share: the platform's name, the heartbeat after a save, and a refused save in words. */

/**
 * The store's platform as a merchant would write it, for "Made in WooCommerce when you save".
 *
 * @param platform The host's platform.
 * @returns The platform's name.
 */
export function platformLabel(platform: PortalHost['platform']): string {
    switch (platform) {
        case 'bigcommerce':
            return 'BigCommerce';
        case 'magento':
            return 'Magento';
        default:
            return 'WooCommerce';
    }
}

/**
 * Asks the store to send its heartbeat now, so it picks up the new mapping version at once. Fired and forgotten.
 *
 * @param store The host's store, or null where there is none.
 */
export function nudgeStore(store: PortalHost['store']): void {
    if (!store || !store.can().includes('heartbeat')) return;

    store.run('heartbeat').catch(() => undefined);
}

/** The screen's own words for the refusals the contract names. */
const SAVE_REFUSALS: Readonly<Record<string, string>> = {
    store_categories_not_reported: msg('Your store has not sent us its categories yet. Update the Data Feed plugin, then save again.'),
    unknown_store_category: msg('One of the categories you chose is no longer in your store. Reload this page to see your categories as they are now, then choose again.'),
    unknown_category: msg('One of our categories changed while you were choosing. Reload this page and save again.'),
};

/**
 * What a refused save says: the screen's own words for the refusals the contract names, the shared explanation for any
 * other, with the reference.
 *
 * @param error What the mutation threw.
 * @returns The sentence shown beside the Save button.
 */
export function saveErrorMessage(error: unknown): string {
    return explainFailure(error, t('Your changes could not be saved. Please try again.'), SAVE_REFUSALS);
}
