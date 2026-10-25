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

/* Which of the store's own categories one of ours probably belongs in, by name. Computed here, never stored or sent. */

export type NamedCategory = { id: string; parent: string | null; name: string };

/** Names that mean the same department in a gun shop. */
const SYNONYMS: readonly (readonly string[])[] = [
    ['Handguns', 'Pistols'],
    ['Ammunition', 'Ammo'],
    ['Knives & Cutlery', 'Knives'],
    ['Holsters & Pouches', 'Holsters'],
    ['Cleaning & Maintenance', 'Cleaning', 'Cleaning Supplies'],
    ['Apparel & Footwear', 'Apparel'],
    ['Optics', 'Optics & Scopes'],
    ['Parts & Components', 'Gun Parts', 'Parts'],
];

/**
 * A category name as it is compared: lower case, "&" as "and", no punctuation, each word without its plural ending.
 *
 * @param name The name as written.
 * @returns The normalised name.
 */
export function normaliseName(name: string): string {
    return name
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .split(' ')
        .filter(word => word !== '')
        .map(singular)
        .join(' ');
}

/** The regular English plurals undone; a word of three letters or fewer, or ending in "ss", keeps its "s". */
function singular(word: string): string {
    if (word.length <= 3 || !word.endsWith('s') || word.endsWith('ss')) return word;
    if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
    if (/(ch|sh|ss|x|z)es$/.test(word)) return word.slice(0, -2);

    return word.slice(0, -1);
}

const SYNONYM_GROUPS: readonly Set<string>[] = SYNONYMS.map(group => new Set(group.map(normaliseName)));

type PreparedCategory = { id: string; name: string; depth: number };

/** Each store category's normalised name and depth, worked out once per list. */
const PREPARED = new WeakMap<readonly NamedCategory[], PreparedCategory[]>();

function prepare(store: readonly NamedCategory[]): PreparedCategory[] {
    const cached = PREPARED.get(store);
    if (cached) return cached;

    const parentOf = new Map(store.map(category => [category.id, category.parent]));
    const depthOf = (id: string): number => {
        let depth = 0;
        let parent = parentOf.get(id) ?? null;
        while (parent !== null && parentOf.has(parent) && depth < store.length) {
            depth++;
            parent = parentOf.get(parent) ?? null;
        }

        return depth;
    };

    const prepared = store.map(category => ({ id: category.id, name: normaliseName(category.name), depth: depthOf(category.id) }));
    PREPARED.set(store, prepared);

    return prepared;
}

/** The other names a department is known by, normalised. */
function synonymsOf(normalisedName: string): Set<string> {
    const synonyms = new Set<string>();

    for (const group of SYNONYM_GROUPS) {
        if (!group.has(normalisedName)) continue;
        for (const name of group) {
            if (name !== normalisedName) synonyms.add(name);
        }
    }

    return synonyms;
}

/**
 * The store category one of ours should go in: the same name, one side of a name written as alternatives, or a synonym.
 * Among equal matches the one nearest the top of the store's tree wins, then the first in its order.
 *
 * @param ourName Our category's name.
 * @param store The store's categories.
 * @returns The store category's id, or null when no name matches.
 */
export function suggestCategory(ourName: string, store: readonly NamedCategory[]): string | null {
    const whole = normaliseName(ourName);
    const parts = ourName.includes('/')
        ? ourName.split('/').map(normaliseName).filter(part => part !== '' && part !== whole)
        : [];
    const synonyms = synonymsOf(whole);

    let best: { id: string; rank: number; depth: number } | null = null;

    for (const category of prepare(store)) {
        const rank = category.name === whole ? 0 : parts.includes(category.name) ? 1 : synonyms.has(category.name) ? 2 : -1;
        if (rank < 0) continue;

        if (best === null || rank < best.rank || (rank === best.rank && category.depth < best.depth)) {
            best = { id: category.id, rank, depth: category.depth };
        }
    }

    return best?.id ?? null;
}
