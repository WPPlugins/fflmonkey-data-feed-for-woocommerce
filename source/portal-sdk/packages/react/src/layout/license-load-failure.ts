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

import { t } from '../i18n/index';
import { withReference } from '../lib/request-failure';

/**
 * Why the licence did not load, in words a merchant can act on. A 401 never reaches here: it ends the session first.
 *
 * @param error RTK Query's error object, or anything else.
 * @returns One sentence: unreachable or a refused address for no status (a browser reports both alike), the page's address for a 403, the status for anything else; the reference after it when the answer carried one.
 */
export function licenseLoadFailure(error: unknown): string {
    const status = statusOf(error);

    if (typeof status !== 'number') {
        return t("This page could not reach FFL Monkey, or FFL Monkey did not accept this page's address.");
    }

    if (status === 403) {
        return withReference(t("FFL Monkey did not accept this page's address for this store's licence."), error);
    }

    return withReference(t('FFL Monkey answered with an error ({status}).', { status }), error);
}

/**
 * The `status` an error object carries.
 *
 * @param error Anything.
 * @returns Its `status`, or undefined when it is not an object or has none.
 */
function statusOf(error: unknown): unknown {
    return typeof error === 'object' && error !== null ? (error as { status?: unknown }).status : undefined;
}
