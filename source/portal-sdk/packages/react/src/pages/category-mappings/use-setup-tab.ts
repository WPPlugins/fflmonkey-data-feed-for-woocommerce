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

import { useMemo, useState } from 'react';
import { useHref } from 'react-router-dom';

import { useHost } from '../../host/context';
import { useTabLink } from '../../layout/use-tab-link';
import { useUnsavedChanges } from '../../shared/use-unsaved-changes';
import type { Proposal } from '../category-setup/proposal';
import { categoriesToMake } from '../category-setup/save-plan';
import { useCategorySetup } from '../category-setup/use-category-setup';
import type { CategoryMappingsResponse } from './api';
import { platformLabel } from './model';
import { savedPlacementLines, tabHead } from './nothing-offered-model';

const DISTRIBUTORS_PATH = '/data-feed/distributors';

/**
 * The Categories tab: the setup, saved in place. A save moves the version, and the page opens again on what was saved.
 * Leaving asks first while the proposal on screen differs from the one the page opened on: drafted from the form, or changed.
 * While the store's distributors offer nothing, the tab shows its saved placements to read and the way to Distributors.
 *
 * @param data Our categories and the store's.
 * @returns The setup, the platform's name, the heading, the saved placements and the link to Distributors.
 */
export function useSetupTab(data: CategoryMappingsResponse) {
    const host = useHost();
    const setup = useCategorySetup(data, 'tab', () => {});
    // What is saved: the page is keyed by the version, so a save opens it again with the new proposal here.
    const [saved] = useState(setup.proposal);
    const savedLines = useMemo(() => savedPlacementLines(data), [data]);
    const distributorsTab = useTabLink(DISTRIBUTORS_PATH, false);
    const distributorsRouterHref = useHref(DISTRIBUTORS_PATH);

    useUnsavedChanges(!isSameProposal(setup.proposal, saved));

    return {
        setup,
        platform: platformLabel(host.platform),
        head: tabHead(setup.head, setup.isNothingOffered),
        savedLines,
        distributorsLink: { href: distributorsTab.href ?? distributorsRouterHref, onClick: distributorsTab.onClick },
    };
}

/**
 * Whether saving one proposal instead of the other changes nothing: every category placed the same way, in whatever order it
 * was placed, and the same new categories made. A new category no placement names any more is not made by the save
 * (`categoriesToMake`), so it does not count: one made for a row that was then put back where it was leaves nothing to lose.
 *
 * @param one A proposal.
 * @param other Another.
 * @returns True when they would save the same.
 */
function isSameProposal(one: Proposal, other: Proposal): boolean {
    const byKey = (entries: [string, unknown][]) => JSON.stringify(entries.sort(([a], [b]) => a.localeCompare(b)));
    const placements = (proposal: Proposal) => byKey(Object.entries(proposal.placements));
    const made = (proposal: Proposal) => byKey(categoriesToMake(proposal).map(category => [category.key, category]));

    return placements(one) === placements(other) && made(one) === made(other);
}
