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
 * The warning shown when the last sync held back a large drop in stock.
 *
 * @returns The notice.
 */
export function LargeDropNotice() {
    return (
        <div className="notice notice-warning">
            <p>
                {t('The last sync found far fewer firearms in FastBound than the one before, so FFL Monkey kept their stock here as it was. If the next sync finds the same, the missing firearms go to 0 in stock. If they are missing from FastBound by mistake, put them back there first.')}
            </p>
        </div>
    );
}
