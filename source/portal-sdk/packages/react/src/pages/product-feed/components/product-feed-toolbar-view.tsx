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

import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';

import { t } from '../../../i18n/index';

type ProductFeedToolbarViewProps = {
    searchInput: string;
    isSearching: boolean;
    isFiltersOpen: boolean;
    activeFilterCount: number;
    onSearchInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onFiltersToggle: () => void;
};

/**
 * The toolbar above the table: the search box, busy while a search runs, and the Filters toggle with its badge.
 *
 * @param props The search box's value, whether a search is running, the panel's state, the filter count, and the handlers.
 * @returns The toolbar's markup.
 */
export function ProductFeedToolbarView({
    searchInput,
    isSearching,
    isFiltersOpen,
    activeFilterCount,
    onSearchInputChange,
    onSearchSubmit,
    onFiltersToggle,
}: ProductFeedToolbarViewProps) {
    return (
        <div className="pf-toolbar">
            <form className="search-box" onSubmit={onSearchSubmit}>
                <input
                    type="search"
                    placeholder={t('Type a keyword to search...')}
                    value={searchInput}
                    onChange={onSearchInputChange}
                />
                <button type="submit" className="button button-primary">
                    {isSearching ? (
                        <>
                            <span className="pf-spinner" aria-hidden="true" />
                            {t('Searching…')}
                        </>
                    ) : (
                        t('Search')
                    )}
                </button>
            </form>

            <button
                type="button"
                className={
                    'pagination-btn pf-filters-toggle' +
                    (isFiltersOpen || activeFilterCount > 0 ? ' is-active' : '')
                }
                onClick={onFiltersToggle}
                aria-expanded={isFiltersOpen}
            >
                <span>
                    {t('Filters')}{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
                {isFiltersOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
        </div>
    );
}
