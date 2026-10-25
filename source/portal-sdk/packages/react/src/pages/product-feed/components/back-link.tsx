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

import { t } from '../../../i18n/index';
import { useListReturn } from '../../../shared/use-list-return';
import { PRODUCT_FEED_PATH } from '../lib/row-model';

/**
 * The "Back to product feed" link at the top of the detail page: a real anchor, so it opens in a new tab too, to the list
 * as the merchant left it.
 *
 * @returns The link's markup.
 */
export function BackLink() {
    const backLink = useListReturn(PRODUCT_FEED_PATH);

    return (
        <a href={backLink.href} onClick={backLink.onClick} className="pf-back-link">
            ← {t('Back to product feed')}
        </a>
    );
}
