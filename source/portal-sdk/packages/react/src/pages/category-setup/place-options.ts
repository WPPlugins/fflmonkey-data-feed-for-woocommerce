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

import type { StoreCategory } from '../category-mappings/api';
import { newTarget, type NewCategory, type Proposal, type Target } from './proposal';
import type { SoldDepartment } from './sold-tree';

/** One category a picker offers: the store's or a new one, in tree order. */
export type PlaceOption = {
    value: Target;
    name: string;
    parent: Target | null;
    depth: number;
    /** "Firearms › Pistols": every name from its root down. */
    path: string;
    /** The products that would land in it or under it. */
    count: number;
    isNew: boolean;
    hasChildren: boolean;
};

type Node = { value: Target; name: string; parent: Target | null; isNew: boolean };

/**
 * Every category a picker offers, each parent before its children and siblings by name.
 *
 * @param store The store categories the pickers may use.
 * @param proposal The placements and the new categories.
 * @param sold What the store sells, for the counts.
 * @returns The options.
 */
export function placeOptions(store: readonly StoreCategory[], proposal: Proposal, sold: readonly SoldDepartment[]): PlaceOption[] {
    const nodes: Node[] = [
        ...store.map(category => ({ value: category.id, name: category.name, parent: category.parent, isNew: false })),
        ...proposal.created.map(category => ({ value: newTarget(category.key), name: category.name, parent: category.parent, isNew: true })),
    ];
    const known = new Set(nodes.map(node => node.value));
    const childrenOf = new Map<Target | null, Node[]>();

    for (const node of nodes) {
        const parent = node.parent !== null && known.has(node.parent) ? node.parent : null;
        childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), { ...node, parent }]);
    }

    const counts = landingCounts(proposal, sold, nodes);
    const options: PlaceOption[] = [];
    const visit = (parent: Target | null, depth: number, path: string) => {
        for (const node of [...(childrenOf.get(parent) ?? [])].sort((first, second) => first.name.localeCompare(second.name))) {
            const nodePath = path === '' ? node.name : `${path} › ${node.name}`;
            const hasChildren = (childrenOf.get(node.value) ?? []).length > 0;
            options.push({ ...node, depth, path: nodePath, count: counts.get(node.value) ?? 0, hasChildren });
            if (depth < nodes.length) visit(node.value, depth + 1, nodePath);
        }
    };
    visit(null, 0, '');

    return options;
}

/**
 * The products that land in each category or under it, from every placement.
 *
 * @param proposal The placements.
 * @param sold What the store sells.
 * @param nodes Every category on offer, for the roll-up to parents.
 * @returns The count by target.
 */
function landingCounts(proposal: Proposal, sold: readonly SoldDepartment[], nodes: readonly Node[]): Map<Target, number> {
    const direct = new Map<Target, number>();
    const add = (target: Target | undefined, count: number) => {
        if (target !== undefined && count > 0) direct.set(target, (direct.get(target) ?? 0) + count);
    };

    for (const department of sold) {
        let rest = department.count;

        for (const kind of department.kinds) {
            let kindRest = kind.count;

            for (const leaf of kind.leaves) {
                if (proposal.placements[leaf.slug] === undefined) continue;
                add(proposal.placements[leaf.slug], leaf.count);
                kindRest -= leaf.count;
            }

            const kindTarget = proposal.placements[kind.slug];
            add(kindTarget, kindTarget === undefined ? 0 : kindRest);
            rest -= kindTarget === undefined ? kind.count - kindRest : kind.count;
        }

        add(proposal.placements[department.slug], rest);
    }

    return rolledUp(direct, nodes);
}

/**
 * Each category's count with its descendants' added in.
 *
 * @param direct The products landing in each category itself.
 * @param nodes Every category, for its parent.
 * @returns The count by target.
 */
function rolledUp(direct: ReadonlyMap<Target, number>, nodes: readonly Node[]): Map<Target, number> {
    const parentOf = new Map(nodes.map(node => [node.value, node.parent]));
    const total = new Map<Target, number>();

    for (const [target, count] of direct) {
        const seen = new Set<Target>();
        for (let at: Target | null | undefined = target; at != null && !seen.has(at); at = parentOf.get(at)) {
            seen.add(at);
            total.set(at, (total.get(at) ?? 0) + count);
        }
    }

    return total;
}

/**
 * The new categories a proposal names.
 *
 * @param created Every new category.
 * @returns Them by target.
 */
export function newByTarget(created: readonly NewCategory[]): Map<Target, NewCategory> {
    return new Map(created.map(category => [newTarget(category.key), category]));
}
