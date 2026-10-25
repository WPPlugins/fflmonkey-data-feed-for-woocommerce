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

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

/**
 * The search box: what is typed, kept in step with the URL's search, and applied on submit.
 *
 * @param searchFilter The search the URL names, or undefined.
 * @param onSearch Applies a submitted search; undefined clears it.
 * @returns The input's value and its handlers.
 */
export function useSearchInput(
    searchFilter: string | undefined,
    onSearch: (search: string | undefined) => void,
) {
    const [searchInput, setSearchInput] = useState(searchFilter ?? '');

    useEffect(() => {
        setSearchInput(searchFilter ?? '');
    }, [searchFilter]);

    return {
        searchInput,
        handleChange: (event: ChangeEvent<HTMLInputElement>) => setSearchInput(event.currentTarget.value),
        handleSubmit: (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            onSearch(searchInput.trim() || undefined);
        },
        reset: () => setSearchInput(''),
    };
}
