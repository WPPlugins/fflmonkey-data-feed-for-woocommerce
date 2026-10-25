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

type PlacementSearchViewProps = {
    query: string;
    hasNoMatch: boolean;
    onSearch: (query: string) => void;
};

/**
 * The search above the placement table, and what it says when nothing matches.
 *
 * @param props What is typed, whether anything matches, and the handler.
 * @returns The search box.
 */
export function PlacementSearchView({ query, hasNoMatch, onSearch }: PlacementSearchViewProps) {
    return (
        <>
            <div className="search-box cs-search">
                <input
                    type="search"
                    value={query}
                    placeholder={t('Find a category…')}
                    aria-label={t('Find a category')}
                    onChange={event => onSearch(event.currentTarget.value)}
                />
            </div>
            {hasNoMatch && <p className="cs-empty">{t('No department or kind matches “{query}”.', { query: query.trim() })}</p>}
        </>
    );
}
