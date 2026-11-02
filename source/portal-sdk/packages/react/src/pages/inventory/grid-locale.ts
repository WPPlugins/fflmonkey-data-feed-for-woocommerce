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
 * The words the inventory grid draws itself, in the screens' language.
 *
 * @returns The grid's words, by the grid's own names for them.
 */
export function gridLocaleText(): Record<string, string> {
    return {
        ariaChecked: t('checked'),
        ariaUnchecked: t('unchecked'),
        ariaHeaderSelection: t('Column with Header Selection'),
        ariaRowSelectAll: t('Press Space to toggle all rows selection'),
        ariaRowToggleSelection: t('Press Space to toggle row selection'),
        ariaRowSelectionDisabled: t('Row Selection is disabled for this row'),
        ariaToggleCellValue: t('Press SPACE to toggle cell value'),
        ariaPageSizeSelectorLabel: t('Page Size'),
        pageSizeSelectorLabel: t('Page Size:'),
        firstPage: t('First Page'),
        lastPage: t('Last Page'),
        nextPage: t('Next Page'),
        previousPage: t('Previous Page'),
        page: t('Page'),
        of: t('of'),
        to: t('to'),
        more: t('more'),
        noRowsToShow: t('No Rows To Show'),
        loadingOoo: t('Loading...'),
    };
}
