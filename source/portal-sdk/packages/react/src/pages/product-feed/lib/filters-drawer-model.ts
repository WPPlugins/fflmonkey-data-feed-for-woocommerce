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

import { t, tn } from '../../../i18n/index';

/**
 * The words on the filters panel's button that closes it onto the list: how many products the filters keep.
 *
 * @param total How many products match, or undefined before the first answer.
 * @param isCounting Whether the list is being asked for again after a change.
 * @returns "Show 12 products", or "Show … products" while the count is not known.
 */
export function showProductsLabel(total: number | undefined, isCounting: boolean): string {
    if (isCounting || total === undefined) return t('Show … products');

    return tn('Show {count} product', 'Show {count} products', total);
}

/**
 * The line above the table while filters are in force: how many products they keep.
 *
 * @param total How many products match, or undefined before the first answer.
 * @returns "12 products", or "…" while the count is not known.
 */
export function matchCountText(total: number | undefined): string {
    if (total === undefined) return '…';

    return tn('{count} product', '{count} products', total);
}

/**
 * Where Tab or Shift+Tab goes so the focus stays in the panel: from the last control to the first, and from the first (or the
 * panel itself) to the last.
 *
 * @param current The focused control's place among the panel's controls, or -1 for the panel itself.
 * @param count How many controls the panel holds.
 * @param isBackward Whether Shift was held.
 * @returns The place of the control to focus, or null to let the browser move the focus.
 */
export function wrappedFocusIndex(current: number, count: number, isBackward: boolean): number | null {
    if (count === 0) return null;
    if (isBackward) return current <= 0 ? count - 1 : null;

    return current === -1 || current === count - 1 ? 0 : null;
}

/**
 * Whether a key press should close the filters panel: Escape, unless a dropdown inside has its list of options open, in
 * which case the press closes that list.
 *
 * @param key The key pressed.
 * @param hasOpenList Whether a dropdown in the panel shows its options.
 * @returns True to close the panel.
 */
export function closesPanel(key: string, hasOpenList: boolean): boolean {
    return key === 'Escape' && !hasOpenList;
}
