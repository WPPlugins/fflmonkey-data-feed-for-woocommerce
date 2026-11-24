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

import { NewTabHint } from './new-tab-hint-view';
import type { AccountSignInLink } from './use-account-sign-in-link';

/**
 * "Invoices and other licences": the account's billing page, opened signed in, in a new tab.
 *
 * @param props The account's link.
 * @returns The button.
 */
export function InvoicesLinkView({ link }: { link: AccountSignInLink }) {
    return (
        <a className="button button-secondary" href={link.href} target="_blank" rel="noopener noreferrer" onClick={link.openSignedIn}>
            {t('Invoices and other licences ↗')}
            <NewTabHint />
        </a>
    );
}
