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

import { useHost } from '../../host/context';
import { useSaveCategoryMappingsMutation, type CategoryMappingRow } from '../category-mappings/api';
import { nudgeStore, saveErrorMessage } from '../category-mappings/model';
import type { Proposal } from './proposal';
import { categoriesToMake, mappingBody } from './save-plan';
import type { SetupAnswers } from './setup-answers';

/**
 * Saving the setup: what the answers remove, then the new categories, then the placements, then a heartbeat so the store moves its products.
 *
 * @param rows Every one of our categories.
 * @param onSaved Called once everything is saved.
 * @returns Whether a save is running, its error, and the saves for a proposal and for FFL Monkey's own tree.
 */
export function useSetupSave(rows: readonly CategoryMappingRow[], onSaved: () => void) {
    const host = useHost();
    const [saveMappings] = useSaveCategoryMappingsMutation();
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = async (work: () => Promise<void>) => {
        setIsSaving(true);
        setError(null);

        try {
            await work();
            nudgeStore(host.store);
            onSaved();
        } catch (failure) {
            setError(failure instanceof Error ? failure.message : saveErrorMessage(failure));
        } finally {
            setIsSaving(false);
        }
    };

    const saveProposal = (proposal: Proposal, answers: SetupAnswers) =>
        run(async () => {
            const store = host.categories;
            if (store && answers.products === 'remove') await store.trashOwnProducts();
            if (store && answers.categories === 'replace') await store.deleteOwnCategories();

            const list = categoriesToMake(proposal);
            const made = list.length > 0 && store ? await store.create(list) : {};

            await saveMappings(mappingBody(rows, proposal, made)).unwrap();
        });

    const saveOurs = () =>
        run(async () => {
            await saveMappings({ mode: 'ours', mappings: [] }).unwrap();
        });

    return { isSaving, error, setError, saveProposal, saveOurs };
}
