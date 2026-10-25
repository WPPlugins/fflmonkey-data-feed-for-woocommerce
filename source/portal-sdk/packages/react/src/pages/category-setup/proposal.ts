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

import type { CategoryMappingRow, CategoryMappingsResponse, ProposedPlacement, StoreCategory } from '../category-mappings/api';
import { normaliseName, suggestCategory } from '../category-mappings/suggest';
import type { SetupAnswers } from './setup-answers';
import type { SetupPlace } from './setup-words';
import type { SoldCategory, SoldDepartment } from './sold-tree';

/** Where one of our categories goes: a store category's id, or `new:` and a new category's key. */
export type Target = string;

/** A category the store makes when the merchant saves. */
export type NewCategory = { key: string; name: string; parent: Target | null };

/** Our categories' places in the store, and the new categories those places need. Our slug to its target; a kind without one follows its department. */
export type Proposal = { placements: Record<string, Target>; created: NewCategory[] };

const NEW_PREFIX = 'new:';

/**
 * Whether a target is a category the store has yet to make.
 *
 * @param target The target.
 * @returns True for a new category's target.
 */
export function isNewTarget(target: Target): boolean {
    return target.startsWith(NEW_PREFIX);
}

/**
 * A new category's target.
 *
 * @param key The new category's key.
 * @returns The target.
 */
export function newTarget(key: string): Target {
    return NEW_PREFIX + key;
}

/**
 * The key inside a new category's target.
 *
 * @param target The target.
 * @returns The key.
 */
export function keyOf(target: Target): string {
    return target.slice(NEW_PREFIX.length);
}

/**
 * Whether a store category is the merchant's own: not the default, and not one the plugin made for FFL Monkey's tree.
 *
 * @param category The store category.
 * @returns True for the merchant's own.
 */
export function isOwnCategory(category: StoreCategory): boolean {
    return !category.is_default && category.is_ours !== true;
}

/** What a proposal is built from. */
export type ProposalInput = {
    sold: readonly SoldDepartment[];
    store: readonly StoreCategory[];
    answers: SetupAnswers;
};

/**
 * The proposal the answers make: the store's own categories matched by name, and FFL Monkey's made where the answers ask.
 *
 * @param input What the store sells, its categories, and the answers that count.
 * @returns The placements and the categories they need.
 */
export function buildProposal({ sold, store, answers }: ProposalInput): Proposal {
    const builder = proposalBuilder(answers.categories === 'replace' ? store.filter(category => !isOwnCategory(category)) : store);
    const isOurs = answers.categories !== 'keep';
    const hasKinds = !isOurs || Number(answers.depth) >= 2;
    const hasLeaves = isOurs && Number(answers.depth) >= 3;
    const mayCreateKinds = isOurs || answers.more === 'kinds';

    for (const department of sold) {
        const target = isOurs ? builder.ours(department) : builder.theirs(department, answers.more !== 'none');
        if (target === null || !hasKinds) continue;

        for (const kind of department.kinds) {
            const kindTarget = builder.under(kind, target, mayCreateKinds);
            if (kindTarget === null || !hasLeaves) continue;

            kind.leaves.forEach(leaf => builder.under(leaf, kindTarget, true));
        }
    }

    return builder.proposal();
}

/**
 * Collects placements and new categories as the proposal is walked.
 *
 * @param store The store categories the proposal may use.
 * @returns The ways one category is placed, and the proposal so far.
 */
function proposalBuilder(store: readonly StoreCategory[]) {
    const placements: Record<string, Target> = {};
    const created: NewCategory[] = [];
    const defaultId = store.find(category => category.is_default)?.id ?? null;

    const make = (category: SoldCategory, parent: Target | null): Target => {
        created.push({ key: category.slug, name: category.name, parent });
        placements[category.slug] = newTarget(category.slug);

        return placements[category.slug];
    };

    const place = (category: SoldCategory, id: string): Target => {
        placements[category.slug] = id;

        return id;
    };

    return {
        /** A department in FFL Monkey's tree: the top-level store category holding it or of its name, the default one for ours of its name, else a new one. */
        ours: (department: SoldCategory): Target => {
            const same = existingUnder(department, null, store) ?? suggestCategory(department.name, store.filter(category => category.is_default));

            return same !== null ? place(department, same) : make(department, null);
        },
        /** A department in the store's own tree: a category of the merchant's whose name matches, else the one holding it, else a new one or the default. */
        theirs: (department: SoldCategory, mayCreate: boolean): Target | null => {
            const match = suggestCategory(department.name, store.filter(isOwnCategory)) ?? existingUnder(department, null, store);
            if (match !== null) return place(department, match);
            if (mayCreate) return make(department, null);

            return defaultId !== null ? place(department, defaultId) : null;
        },
        /** A category under its parent's target: the store category there holding it or of its name, else a new one, else it follows the parent. */
        under: (category: SoldCategory, parent: Target, mayCreate: boolean): Target | null => {
            if (parent === defaultId) return null;

            const same = isNewTarget(parent) ? null : existingUnder(category, parent, store);
            if (same !== null) return place(category, same);

            return mayCreate ? make(category, parent) : null;
        },
        proposal: (): Proposal => ({ placements, created }),
    };
}

/**
 * The store category directly under a parent that already holds this one of ours, else one of the same name.
 *
 * @param category Our category.
 * @param parent The parent's target, or null for the top level.
 * @param store The store's categories.
 * @returns Its id, or null.
 */
function existingUnder(category: Pick<SoldCategory, 'slug' | 'name'>, parent: Target | null, store: readonly StoreCategory[]): string | null {
    const holder = store.find(term => term.parent === parent && term.canonical_slug === category.slug);

    return holder?.id ?? sameNameUnder(category.name, parent, store);
}

/**
 * The store category directly under a parent whose name is the same as this one.
 *
 * @param name Our category's name.
 * @param parent The parent's target, or null for the top level.
 * @param store The store's categories.
 * @returns Its id, or null.
 */
function sameNameUnder(name: string, parent: Target | null, store: readonly StoreCategory[]): string | null {
    const wanted = normaliseName(name);

    return store.find(category => category.parent === parent && !category.is_default && normaliseName(category.name) === wanted)?.id ?? null;
}

/**
 * The placements a store saved before, for the ones whose category it still has.
 *
 * @param rows Our categories, with the store's saved answers.
 * @param store The store's categories.
 * @returns The proposal they make, with nothing new.
 */
export function savedProposal(rows: readonly CategoryMappingRow[], store: readonly StoreCategory[]): Proposal {
    const known = new Set(store.map(category => category.id));
    const placements: Record<string, Target> = {};

    for (const row of rows) {
        if (row.target_term_id !== null && known.has(row.target_term_id)) placements[row.slug] = row.target_term_id;
    }

    return { placements, created: [] };
}

/**
 * Where a store on FFL Monkey's tree has each of our categories: the store category holding it.
 *
 * @param rows Our categories.
 * @param store The store's categories.
 * @returns The proposal they make, with nothing new.
 */
export function heldProposal(rows: readonly CategoryMappingRow[], store: readonly StoreCategory[]): Proposal {
    const holders = new Map(store.filter(category => category.canonical_slug).map(category => [category.canonical_slug, category.id]));
    const placements: Record<string, Target> = {};

    for (const row of rows) {
        const holder = holders.get(row.slug);
        if (holder !== undefined) placements[row.slug] = holder;
    }

    return { placements, created: [] };
}

/**
 * The placements the setup opens on: a saved store's answers, and on the Categories tab a store on FFL Monkey's tree where its products are.
 *
 * @param data Our categories and the store's.
 * @param place Where the setup is shown.
 * @returns The proposal, or null to open on the form.
 */
export function openingProposal(data: CategoryMappingsResponse, place: SetupPlace): Proposal | null {
    if (data.mode === 'store' && data.decided_at !== null) return savedProposal(data.categories, data.store_categories);
    if (place === 'tab' && data.mode === 'ours' && data.store_categories.some(category => category.is_ours === true)) return heldProposal(data.categories, data.store_categories);

    return null;
}

/**
 * The AI's placements as a proposal: a new category for each one it proposes, under a store category or its department's place, unless the store already has it there.
 *
 * @param placements The AI's answer, departments first.
 * @param store The store's categories, the ones the plugin made included.
 * @returns The proposal.
 */
export function proposalFromAi(placements: readonly ProposedPlacement[], store: readonly StoreCategory[]): Proposal {
    const proposal: Proposal = { placements: {}, created: [] };

    for (const placement of placements) {
        if (placement.store_id !== null) {
            proposal.placements[placement.slug] = placement.store_id;
            continue;
        }
        if (placement.new_name === null) continue;

        const parent = placement.new_parent_store_id ?? (placement.new_parent_slug !== null ? (proposal.placements[placement.new_parent_slug] ?? newTarget(placement.new_parent_slug)) : null);
        const existing = parent !== null && isNewTarget(parent) ? null : existingUnder({ slug: placement.slug, name: placement.new_name }, parent, store);
        if (existing !== null) {
            proposal.placements[placement.slug] = existing;
            continue;
        }

        proposal.created.push({ key: placement.slug, name: placement.new_name, parent });
        proposal.placements[placement.slug] = newTarget(placement.slug);
    }

    return proposal;
}
