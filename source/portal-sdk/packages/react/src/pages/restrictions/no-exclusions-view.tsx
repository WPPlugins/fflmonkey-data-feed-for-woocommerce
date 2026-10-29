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

import { Filter } from 'lucide-react';
import { Link } from 'react-router-dom';

import { NEW_RESTRICTION_PATH } from './paths';
import { t } from '../../i18n/index';

/**
 * A store with no advanced exclusion of its own: what one is for, and the one way to add it.
 *
 * @returns The box.
 */
export function NoExclusionsView() {
    return (
        <div className="ex-empty">
            <span className="ex-icon-box" aria-hidden="true">
                <Filter />
            </span>
            <div className="ex-empty__words">
                <b>{t('Nothing else is left out yet.')}</b>
                <p>{t('Add an exclusion for what a department switch cannot say: one brand, low stock, a cost, or a list of UPCs or SKUs.')}</p>
            </div>
            <Link className="button-primary ex-empty__add" to={NEW_RESTRICTION_PATH}>
                {t('+ Add exclusion')}
            </Link>
        </div>
    );
}
