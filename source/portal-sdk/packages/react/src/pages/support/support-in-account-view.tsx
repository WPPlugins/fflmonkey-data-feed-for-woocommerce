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
 * Where Support is when the FFL Monkey account runs these screens: one sentence, and one link to the account's own Support page.
 *
 * @param props The account's Support page.
 * @returns The screen.
 */
export function SupportInAccountView({ accountUrl }: { accountUrl: string }) {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>{t('Support')}</h3>
            </div>
            <p className="content-description">{t('Support for this store is in your FFL Monkey account.')}</p>
            <p>
                <a className="button button-primary" href={accountUrl}>
                    {t('Open Support')}
                </a>
            </p>
        </div>
    );
}
