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

import { placeOptions } from '../category-setup/place-options';
import { openingProposal } from '../category-setup/proposal';
import type { CategoryMappingsResponse } from './api';
import { t } from '../../i18n/index';

/** One saved placement, read-only: our category's path and the store category it goes to. */
export type SavedPlacementLine = { slug: string; ours: string; store: string };

/**
 * The placements the tab opens on, as lines to read while the store's distributors offer nothing to place.
 *
 * @param data Our categories and the store's.
 * @returns One line per placed category, in our tree's order.
 */
export function savedPlacementLines(data: CategoryMappingsResponse): SavedPlacementLine[] {
    const proposal = openingProposal(data, 'tab');
    if (proposal === null) return [];

    const storePaths = new Map(placeOptions(data.store_categories, proposal, []).map(option => [option.value, option.path]));
    const names = new Map(data.categories.map(row => [row.slug, row]));
    const oursPath = (slug: string): string => {
        const row = names.get(slug);
        if (row === undefined) return slug;

        return row.parent !== null && names.has(row.parent) ? `${oursPath(row.parent)} › ${row.name}` : row.name;
    };

    return data.categories
        .filter(row => proposal.placements[row.slug] !== undefined)
        .map(row => ({ slug: row.slug, ours: oursPath(row.slug), store: storePaths.get(proposal.placements[row.slug]) ?? row.target_name ?? '' }));
}

/**
 * The tab's heading: the setup's own, or a plain title while there is nothing to place.
 *
 * @param head The setup's heading for its stage.
 * @param isNothingOffered True when the store's distributors offer no department yet.
 * @returns The title and the text under it.
 */
export function tabHead(head: { title: string; text: string }, isNothingOffered: boolean): { title: string; text: string } {
    if (!isNothingOffered) return head;

    return { title: t('Your categories'), text: '' };
}
