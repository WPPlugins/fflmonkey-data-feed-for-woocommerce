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

import { HostUnavailableError } from '../../../../core/src/index';
import { t } from '../../i18n/index';

/**
 * What a failed save of the website health switch says: the store's own reason when it refused, else to try again.
 *
 * @param failure What the host's save rejected with.
 * @returns The notice.
 */
export function healthSharingFailure(failure: unknown): string {
    if (failure instanceof Error && !(failure instanceof HostUnavailableError) && failure.message !== '') return failure.message;

    return t('Could not change website health sharing. Try again in a moment.');
}
