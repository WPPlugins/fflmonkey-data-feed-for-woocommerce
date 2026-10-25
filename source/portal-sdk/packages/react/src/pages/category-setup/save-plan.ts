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

import type { NewStoreCategory } from '../../../../core/src/index';

import type { CategoryMappingRow, SaveCategoryMappingsBody } from '../category-mappings/api';
import { isNewTarget, keyOf, newTarget, type NewCategory, type Proposal, type Target } from './proposal';

/**
 * The new categories the store has to make: the ones a placement names and the new ones above them, each parent first.
 *
 * @param proposal The placements and the new categories.
 * @returns What to hand the store, in order.
 */
export function categoriesToMake(proposal: Proposal): NewStoreCategory[] {
    const byTarget = new Map(proposal.created.map(category => [newTarget(category.key), category]));
    const ordered: NewCategory[] = [];
    const added = new Set<Target>();

    const add = (target: Target, trail: ReadonlySet<Target>) => {
        const category = byTarget.get(target);
        if (category === undefined || added.has(target) || trail.has(target)) return;

        if (category.parent !== null && isNewTarget(category.parent)) add(category.parent, new Set([...trail, target]));

        added.add(target);
        ordered.push(category);
    };

    Object.values(proposal.placements).filter(isNewTarget).forEach(target => add(target, new Set()));

    return ordered.map(category => ({
        key: category.key,
        name: category.name,
        parent: category.parent !== null && !isNewTarget(category.parent) ? category.parent : null,
        parentKey: category.parent !== null && isNewTarget(category.parent) && added.has(category.parent) ? keyOf(category.parent) : null,
    }));
}

/**
 * The save the backend takes: the store's own categories, and an answer for every one of ours, a term id or none.
 *
 * @param rows Every one of our categories.
 * @param proposal The placements.
 * @param made The store's id for each new category, by key.
 * @returns The request body.
 */
export function mappingBody(rows: readonly CategoryMappingRow[], proposal: Proposal, made: Readonly<Record<string, string>>): SaveCategoryMappingsBody {
    return {
        mode: 'store',
        mappings: rows.map(row => ({ slug: row.slug, target_term_id: termIdOf(proposal.placements[row.slug], made) })),
    };
}

/**
 * A placement as the store's term id.
 *
 * @param target The placement, or undefined for none.
 * @param made The new categories' ids.
 * @returns The id, or null to follow the category above.
 */
function termIdOf(target: Target | undefined, made: Readonly<Record<string, string>>): string | null {
    if (target === undefined) return null;
    if (!isNewTarget(target)) return target;

    return made[keyOf(target)] ?? null;
}
