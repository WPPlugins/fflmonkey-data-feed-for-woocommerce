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

import { Icon } from '../../category-mappings/icons';
import type { DepartmentSwitches } from './use-departments';
import { t } from '../../../i18n/index';

/**
 * "Turn all on" and "Turn all off" as two buttons with a switch icon each.
 *
 * @param props The switches.
 * @returns The buttons, or nothing while there are no departments to turn.
 */
export function DepartmentsBulkView({ switches }: { switches: DepartmentSwitches }) {
    if (switches.isLoading || switches.isError || switches.departments.length === 0) return null;

    return (
        <div className="dp-bulk">
            <button type="button" className="button" onClick={() => switches.setAll(true)}>
                <Icon name="switchOn" />
                {t('Turn all on')}
            </button>
            <button type="button" className="button" onClick={() => switches.setAll(false)}>
                <Icon name="switchOff" />
                {t('Turn all off')}
            </button>
        </div>
    );
}
