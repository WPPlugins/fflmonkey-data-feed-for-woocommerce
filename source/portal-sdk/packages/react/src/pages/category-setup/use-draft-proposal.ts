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

import { useProposeCategoryPlacementsMutation, type StoreCategory } from '../category-mappings/api';
import { buildProposal, proposalFromAi, type Proposal } from './proposal';
import type { SetupAnswers } from './setup-answers';
import type { SoldDepartment } from './sold-tree';
import { t } from '../../i18n/index';

/**
 * Drafting the proposal: the AI's, for a store keeping its own categories, else FFL Monkey's tree laid out in the browser.
 *
 * @returns The draft, and the note to show when the AI could not answer and names were matched instead.
 */
export function useDraftProposal() {
    const [propose] = useProposeCategoryPlacementsMutation();
    const [note, setNote] = useState<string | null>(null);

    const draft = async (sold: readonly SoldDepartment[], store: readonly StoreCategory[], answers: SetupAnswers): Promise<Proposal> => {
        setNote(null);
        if (answers.categories !== 'keep') return buildProposal({ sold, store, answers });

        try {
            const answer = await propose({ plan: answers.more, categories: soldSlugs(sold) }).unwrap();

            return proposalFromAi(answer.placements, store);
        } catch {
            setNote(t('Our AI is not available right now, so this proposal matches names. Change any of it before you save.'));

            return buildProposal({ sold, store, answers });
        }
    };

    return { draft, note };
}

/**
 * The departments and kinds the store sells, departments first.
 *
 * @param sold What the store sells.
 * @returns Their slugs.
 */
function soldSlugs(sold: readonly SoldDepartment[]): string[] {
    return [...sold.map(department => department.slug), ...sold.flatMap(department => department.kinds.map(kind => kind.slug))];
}
