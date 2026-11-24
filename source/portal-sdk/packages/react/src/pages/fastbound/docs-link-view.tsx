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

/**
 * "Where do I find these?": FFL Monkey's page on where FastBound shows the account number and API key, in a new tab.
 *
 * @param props The page's address.
 * @returns The link, at the end of the form's buttons.
 */
export function DocsLinkView({ docsUrl }: { docsUrl: string }) {
    return (
        <a className="fb-push" href={docsUrl} target="_blank" rel="noopener noreferrer">
            {t('Where do I find these?')}
            <ExternalLink aria-hidden="true" />
        </a>
    );
}
