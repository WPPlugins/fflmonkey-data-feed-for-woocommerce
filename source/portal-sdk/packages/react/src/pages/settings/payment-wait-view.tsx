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

import { t } from '../../i18n/index';

/**
 * What the page is doing while the merchant pays in Stripe's tab, in a status line that is there before it speaks.
 *
 * @param props Whether the page is waiting for a payment, and the class its line wears where it shows.
 * @returns The status line.
 */
export function PaymentWaitView({ isWaiting, className }: { isWaiting: boolean; className: string }) {
    return (
        <div role="status">
            {isWaiting && <p className={className}>{t('Finish paying in the new tab. This page updates as soon as Stripe confirms the payment.')}</p>}
        </div>
    );
}
