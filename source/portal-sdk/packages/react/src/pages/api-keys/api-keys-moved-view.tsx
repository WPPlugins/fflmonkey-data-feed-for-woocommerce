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

import { ExternalLink } from 'lucide-react';

import { t } from '../../i18n/index';
import type { AccountSignInLink } from '../settings/use-account-sign-in-link';

/**
 * Where the API keys tab was: one sentence, and one button into the account in a new tab.
 *
 * @param props The account's page for this store's keys: its address and the click that opens it signed in.
 * @returns The screen.
 */
export function ApiKeysMovedView({ accountLink }: { accountLink: AccountSignInLink }) {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>{t('API keys')}</h3>
            </div>
            <p className="content-description">{t('API keys are managed in your FFL Monkey account.')}</p>
            <p>
                <a className="button button-primary" href={accountLink.href} target="_blank" rel="noopener noreferrer" onClick={accountLink.openSignedIn}>
                    {t('Open API keys')}
                    <ExternalLink size={13} aria-hidden="true" style={{ marginLeft: 6, verticalAlign: '-2px' }} />
                </a>
            </p>
        </div>
    );
}
