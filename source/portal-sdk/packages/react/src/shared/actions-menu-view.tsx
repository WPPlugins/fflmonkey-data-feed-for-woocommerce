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
import type { useActionsMenu } from './use-actions-menu';

type ActionsMenuViewProps = {
    label: string;
    items: MenuItem[];
    menu: ReturnType<typeof useActionsMenu>;
};

/**
 * A More actions button and the list it opens under its right edge.
 *
 * @param props The button's words, the entries, and the menu's state.
 * @returns The menu.
 */
export function ActionsMenuView({ label, items, menu }: ActionsMenuViewProps) {
    return (
        <div className="actions-menu" ref={menu.containerRef} onKeyDown={menu.onKeyDown}>
            <button
                type="button"
                ref={menu.buttonRef}
                className="button button-secondary actions-menu__button"
                aria-haspopup="menu"
                aria-expanded={menu.isOpen}
                onClick={menu.toggle}
            >
                {label}
                <svg className="actions-menu__chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 6l4 4 4-4" />
                </svg>
            </button>
            {menu.isOpen && (
                <div className="actions-menu__list" role="menu" aria-label={label} ref={menu.listRef}>
                    {items.map(item => <MenuItemView key={item.key} item={item} onDone={() => menu.close(false)} />)}
                </div>
            )}
        </div>
    );
}

/**
 * A menu's only entry, drawn as a button in the row instead of a menu.
 *
 * @param props The entry.
 * @returns A link into a new tab, or a button.
 */
export function ActionButtonView({ item }: { item: MenuItem }) {
    const className = item.isDanger ? 'button button-danger' : 'button button-secondary';

    if (item.href !== undefined) {
        return (
            <a className={className} href={item.href} target="_blank" rel="noopener noreferrer" onClick={item.onFollow}>
                {item.label}
                <span className="actions-menu__sr"> {t('(opens in a new tab)')}</span>
            </a>
        );
    }

    return (
        <button type="button" className={className} disabled={item.isDisabled} onClick={item.onSelect}>
            {item.label}
        </button>
    );
}

/**
 * One entry: a link into a new tab, or a button.
 *
 * @param props The entry, and what closes the menu once it is chosen.
 * @returns The entry.
 */
function MenuItemView({ item, onDone }: { item: MenuItem; onDone: () => void }) {
    const className = item.isDanger ? 'actions-menu__item actions-menu__item--danger' : 'actions-menu__item';

    if (item.href !== undefined) {
        return (
            <a
                role="menuitem"
                className={className}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={event => {
                    item.onFollow?.(event);
                    onDone();
                }}
            >
                {item.label}
                <span className="actions-menu__sr"> {t('(opens in a new tab)')}</span>
            </a>
        );
    }

    return (
        <button
            type="button"
            role="menuitem"
            className={className}
            disabled={item.isDisabled}
            onClick={() => {
                onDone();
                item.onSelect?.();
            }}
        >
            {item.label}
        </button>
    );
}
