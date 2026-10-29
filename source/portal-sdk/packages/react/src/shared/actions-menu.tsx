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

import { t } from '../i18n/index';

import type { MenuItem } from './actions-menu-options';
import { ActionButtonView, ActionsMenuView } from './actions-menu-view';
import { useActionsMenu } from './use-actions-menu';

export type { MenuItem } from './actions-menu-options';

/**
 * More actions: the entries a screen keeps out of its row of buttons, behind one button.
 *
 * @param props The entries.
 * @returns The menu; its only entry as a plain button when there is one; nothing when there is none.
 */
export function ActionsMenu({ items }: { items: MenuItem[] }) {
    const menu = useActionsMenu();

    if (items.length === 0) return null;
    if (items.length === 1) return <ActionButtonView item={items[0]} />;

    return <ActionsMenuView label={t('More actions')} items={items} menu={menu} />;
}
