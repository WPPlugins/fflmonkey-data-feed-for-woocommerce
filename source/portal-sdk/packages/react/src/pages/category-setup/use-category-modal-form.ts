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

import { useState } from 'react';

import type { PlaceOption } from './place-options';
import type { Target } from './proposal';
import type { CategoryModalRequest } from './use-proposal';

/**
 * The category modal's fields: the name, and the category it goes under, never itself or one of its own.
 *
 * @param request What the modal was opened for.
 * @param options Every category on offer.
 * @param onSubmit Takes the name and the parent.
 * @returns The fields, the parents on offer, whether it can be submitted, and the handlers.
 */
export function useCategoryModalForm(request: CategoryModalRequest, options: readonly PlaceOption[], onSubmit: (name: string, parent: Target | null) => void) {
    const [name, setName] = useState(request.name);
    const [parent, setParent] = useState<Target | null>(request.mode === 'rename' ? request.parent : null);
    const self = request.mode === 'rename' ? request.target : null;
    const isValid = name.trim() !== '';

    return {
        name,
        parent,
        parents: self === null ? options : options.filter(option => !isWithin(option, self, options)),
        isValid,
        setName,
        setParent,
        submit: () => {
            if (isValid) onSubmit(name.trim(), parent);
        },
    };
}

/**
 * Whether an option is a category or sits under it.
 *
 * @param option The option.
 * @param target The category.
 * @param options Every option, for the parents.
 * @returns True when it is the category or one of its own.
 */
function isWithin(option: PlaceOption, target: Target, options: readonly PlaceOption[]): boolean {
    const parentOf = new Map(options.map(one => [one.value, one.parent]));
    const seen = new Set<Target>();

    for (let at: Target | null = option.value; at !== null && !seen.has(at); at = parentOf.get(at) ?? null) {
        if (at === target) return true;
        seen.add(at);
    }

    return false;
}
