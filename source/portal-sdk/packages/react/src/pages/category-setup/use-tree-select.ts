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

import { createContext, useContext, useMemo, useState } from 'react';

import type { PlaceOption } from './place-options';

/** One row of a tree picker: a category, or the row that offers to make one from what was typed. */
export type TreeOption = PlaceOption & { isCreate?: boolean; createLabel?: string };

/** What a tree picker's rows need from the picker: which branches are open, the pencil's action, and whether rows show counts. */
export type TreeSelectState = {
    open: ReadonlySet<string>;
    toggle: (value: string) => void;
    onRename?: (value: string) => void;
    /** False where the options carry no product counts. */
    hasCounts?: boolean;
};

export const TreeSelectContext = createContext<TreeSelectState>({ open: new Set(), toggle: () => {} });

/**
 * The picker's rows, as the slots read them.
 *
 * @returns The state its picker provides.
 */
export function useTreeSelectState(): TreeSelectState {
    return useContext(TreeSelectContext);
}

/**
 * A tree picker's state: the branches open (those holding the choices to begin with), the choices, and which rows show.
 *
 * @param options Every category, parents before children.
 * @param value The chosen category, or several, or null.
 * @returns The chosen option, all the chosen options, the open branches, the toggle, and the filter react-select calls.
 */
export function useTreeSelect(options: readonly TreeOption[], value: string | readonly string[] | null) {
    const byValue = useMemo(() => new Map(options.map(option => [option.value, option])), [options]);
    const values = value === null ? [] : typeof value === 'string' ? [value] : value;
    const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(values.flatMap(each => [...ancestorsOf(each, byValue)])));

    const toggle = (target: string) =>
        setOpen(current => {
            const next = new Set(current);
            if (next.has(target)) next.delete(target);
            else next.add(target);

            return next;
        });

    const isShown = (option: TreeOption) => [...ancestorsOf(option.value, byValue)].every(ancestor => open.has(ancestor));

    const filterOption = (candidate: { data: TreeOption }, input: string) => {
        if (candidate.data.isCreate) return true;
        if (input.trim() === '') return isShown(candidate.data);

        return candidate.data.path.toLowerCase().includes(input.trim().toLowerCase());
    };

    const selectedMany = values.map(each => byValue.get(each)).filter((option): option is TreeOption => option !== undefined);

    return { selected: selectedMany[0] ?? null, selectedMany, open, toggle, filterOption };
}

/**
 * Every category above one.
 *
 * @param value The category, or null.
 * @param byValue Every category by value.
 * @returns The values of its ancestors.
 */
function ancestorsOf(value: string | null, byValue: ReadonlyMap<string, TreeOption>): Set<string> {
    const found = new Set<string>();

    for (let at = value === null ? null : byValue.get(value)?.parent ?? null; at !== null && !found.has(at); at = byValue.get(at)?.parent ?? null) {
        found.add(at);
    }

    return found;
}
