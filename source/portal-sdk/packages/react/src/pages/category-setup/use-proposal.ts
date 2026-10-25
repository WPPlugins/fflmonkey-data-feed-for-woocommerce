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

import { isNewTarget, newTarget, type NewCategory, type Proposal, type Target } from './proposal';

/** The category modal: making a new category for one row, or renaming or moving a new one. */
export type CategoryModalRequest =
    | { mode: 'create'; name: string; forSlug: string; forName: string }
    | { mode: 'rename'; target: Target; name: string; parent: Target | null };

/**
 * The proposal as the merchant changes it: a row placed elsewhere, a category made from a picker, a new category renamed or moved.
 *
 * @param initial The proposal the screen opens on.
 * @returns The proposal, the modal it opens, and the ways it changes.
 */
export function useProposal(initial: () => Proposal) {
    const [proposal, setProposal] = useState<Proposal>(initial);
    const [modal, setModal] = useState<CategoryModalRequest | null>(null);
    const [made, setMade] = useState(0);

    const pick = (slug: string, target: Target | null) =>
        setProposal(current => ({ ...current, placements: withPlacement(current.placements, slug, target) }));

    const create = (name: string, parent: Target | null, forSlug: string) => {
        const key = `custom-${made + 1}`;
        setMade(made + 1);
        setProposal(current => ({
            created: [...current.created, { key, name, parent }],
            placements: withPlacement(current.placements, forSlug, newTarget(key)),
        }));
    };

    const rename = (target: Target, name: string, parent: Target | null) =>
        setProposal(current => ({
            ...current,
            created: current.created.map(category => (newTarget(category.key) === target ? { ...category, name, parent: safeParent(current.created, target, parent) } : category)),
        }));

    const submitModal = (name: string, parent: Target | null) => {
        if (modal?.mode === 'create') create(name, parent, modal.forSlug);
        if (modal?.mode === 'rename') rename(modal.target, name, parent);
        setModal(null);
    };

    const openRename = (target: Target) => {
        const category = proposal.created.find(one => newTarget(one.key) === target);
        if (category) setModal({ mode: 'rename', target, name: category.name, parent: category.parent });
    };

    return {
        proposal,
        modal,
        replace: setProposal,
        pick,
        openCreate: (name: string, forSlug: string, forName: string) => setModal({ mode: 'create', name, forSlug, forName }),
        openRename,
        closeModal: () => setModal(null),
        submitModal,
    };
}

/**
 * The placements with one row's changed: a target, or none to follow the category above.
 *
 * @param placements The placements.
 * @param slug The row.
 * @param target Where it goes, or null.
 * @returns The new placements.
 */
function withPlacement(placements: Readonly<Record<string, Target>>, slug: string, target: Target | null): Record<string, Target> {
    const next = { ...placements };
    if (target === null) delete next[slug];
    else next[slug] = target;

    return next;
}

/**
 * A new parent for a new category, refused when it would sit under itself.
 *
 * @param created Every new category.
 * @param target The category being moved.
 * @param parent The parent asked for.
 * @returns The parent, or the top level when it would loop.
 */
function safeParent(created: readonly NewCategory[], target: Target, parent: Target | null): Target | null {
    const parentOf = new Map(created.map(category => [newTarget(category.key), category.parent]));

    for (let at = parent, steps = 0; at !== null && isNewTarget(at) && steps <= created.length; at = parentOf.get(at) ?? null, steps++) {
        if (at === target) return null;
    }

    return parent;
}

