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

import { useHost } from '../../host/context';
import type { CategoryMappingsResponse } from '../category-mappings/api';
import { useExpandedRows } from '../category-mappings/use-expanded-rows';
import { useGetDepartmentsQuery } from '../restrictions/api';
import { placeOptions } from './place-options';
import { isOwnCategory, openingProposal } from './proposal';
import { DEFAULT_ANSWERS, effectiveAnswers, formRows, removesAnything, type SetupAnswers, type StoreFacts } from './setup-answers';
import { oursCounts, soldTree, unplacedDepartments } from './sold-tree';
import { useDraftProposal } from './use-draft-proposal';
import { useOwnProducts } from './use-own-products';
import { usePlacementSearch } from './use-placement-search';
import { useProposal } from './use-proposal';
import { useSetupSave } from './use-setup-save';
import { generatingSteps, primaryLabel, removalLines, stageHead, unplacedLine, type SetupPlace } from './setup-words';

/** Where the setup is: the form, the proposal being drafted, or the proposal to change and save. */
export type SetupStage = 'form' | 'generating' | 'proposal';

/** Everything the setup's views read and call. */
export type CategorySetup = ReturnType<typeof useCategorySetup>;

/**
 * The categories setup: the form, the proposal its answers make, the changes to it, and the save.
 *
 * @param data Our categories and the store's, as the Categories screen reads them.
 * @param place Where the setup is shown, for the primary button's words.
 * @param onSaved Called once the setup is saved.
 * @returns The stage, its words, the answers, the proposal, its options, and the handlers.
 */
export function useCategorySetup(data: CategoryMappingsResponse, place: SetupPlace, onSaved: () => void) {
    const host = useHost();
    const departments = useGetDepartmentsQuery();
    const ownProducts = useOwnProducts();
    const [opening] = useState(() => openingProposal(data, place));
    const edits = useProposal(() => opening ?? { placements: {}, created: [] });
    const expanded = useExpandedRows();
    const saving = useSetupSave(data.categories, onSaved);
    const drafting = useDraftProposal();
    const [stage, setStage] = useState<SetupStage>(opening !== null ? 'proposal' : 'form');
    const [answers, setAnswers] = useState<SetupAnswers>(DEFAULT_ANSWERS);
    const [confirmed, setConfirmed] = useState({ backup: false, remove: false });
    const [isFresh, setIsFresh] = useState(false);

    const isNothingOffered = departments.currentData?.departments.length === 0;
    const sold = useMemo(() => (departments.currentData ? soldTree(departments.currentData, data.categories) : []), [departments.currentData, data.categories]);
    const search = usePlacementSearch(sold, expanded.open);
    const facts: StoreFacts = {
        ownProducts: host.categories ? ownProducts : null,
        ownCategories: data.store_categories.filter(isOwnCategory).length,
        canChange: host.categories !== undefined,
        oursCounts: oursCounts(sold),
        platform: host.platform,
    };
    const effective = effectiveAnswers(facts, answers);
    const isOursOnly = !facts.canChange && effective.categories === 'add';
    const isRemoving = stage === 'proposal' && removesAnything(effective);
    const visibleStore = stage === 'proposal' && effective.categories === 'replace' ? data.store_categories.filter(category => !isOwnCategory(category)) : data.store_categories;
    const defaultName = data.store_categories.find(category => category.is_default)?.name ?? null;

    const generate = async () => {
        saving.setError(null);
        if (isOursOnly) {
            await saving.saveOurs();
            return;
        }

        if (effective.categories === 'keep') setStage('generating');
        edits.replace(await drafting.draft(sold, data.store_categories, effective));
        setConfirmed({ backup: false, remove: false });
        setIsFresh(true);
        setStage('proposal');
    };

    const primary = () => {
        if (stage === 'form') void generate();
        if (stage === 'proposal') void saving.saveProposal(edits.proposal, effective);
    };

    return {
        stage,
        head: stageHead(stage, edits.proposal, isFresh, isNothingOffered),
        steps: generatingSteps(facts, sold, effective),
        note: stage === 'proposal' ? drafting.note : null,
        removals: isRemoving ? removalLines(effective, facts, defaultName) : [],
        unplaced: stage === 'proposal' ? unplacedLine(unplacedDepartments(sold, edits.proposal.placements), defaultName) : null,
        primaryLabel: primaryLabel(stage, place, saving.isSaving, isOursOnly),
        answers: effective,
        facts,
        rows: formRows(facts, answers),
        sold,
        search,
        isLoading: departments.isLoading,
        isNothingOffered,
        isOursOnly,
        isFresh,
        isRemoving,
        confirmed,
        proposal: edits.proposal,
        options: placeOptions(visibleStore, edits.proposal, sold),
        modal: edits.modal,
        expanded: expanded.expanded,
        isSaving: saving.isSaving,
        error: saving.error,
        canPrimary: canPrimary(stage, saving.isSaving, departments.isLoading, isRemoving, confirmed),
        setAnswer: (key: keyof SetupAnswers, value: string) => setAnswers(current => ({ ...current, [key]: value })),
        setConfirmed: (key: 'backup' | 'remove', isChecked: boolean) => setConfirmed(current => ({ ...current, [key]: isChecked })),
        toggle: expanded.toggle,
        openFromRow: (slug: string, target: EventTarget) => {
            if (!(target instanceof Element) || !target.closest('button, input, label, .cs-select')) expanded.toggle(slug);
        },
        pick: edits.pick,
        openCreate: edits.openCreate,
        openRename: edits.openRename,
        closeModal: edits.closeModal,
        submitModal: edits.submitModal,
        changeAnswers: () => setStage('form'),
        primary,
    };
}

/**
 * Whether the page's one primary button can be pressed.
 *
 * @param stage The stage.
 * @param isSaving True while a save runs.
 * @param isLoading True while what the store sells is loading.
 * @param isRemoving True when saving removes the merchant's products or categories.
 * @param confirmed The two ticks a removal waits for.
 * @returns True when it can.
 */
function canPrimary(stage: SetupStage, isSaving: boolean, isLoading: boolean, isRemoving: boolean, confirmed: { backup: boolean; remove: boolean }): boolean {
    if (isSaving || isLoading || stage === 'generating') return false;
    if (stage === 'form') return true;

    return !isRemoving || (confirmed.backup && confirmed.remove);
}
