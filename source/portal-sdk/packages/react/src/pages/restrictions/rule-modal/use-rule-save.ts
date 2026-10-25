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

import type { ProductRestriction, ProductRestrictionInput } from '../api';
import { ruleInput, suggestName, type Draft, type ExclusionOptions } from '../exclusion';
import type { Resolved } from '../paste-model';
import { useWriteRestriction } from '../use-write-restriction';
import { listDraft, matchDraft, type RuleForm } from './rule-model';
import { t } from '../../../i18n/index';
import { explainFailure } from '../../../lib/request-failure';

type RuleSaveArguments = {
    form: RuleForm;
    options: ExclusionOptions;
    editing: ProductRestriction | null;
    /** Looks the pasted list up, or answers from the last lookup of the same list. */
    resolveCodes: () => Promise<Resolved>;
    onSaved: () => void;
};

/**
 * Saving the modal's exclusion: the conditions as they are, or the pasted list once looked up.
 *
 * @param request The form, the names behind its ids, what it edits, the lookup, and what follows a save.
 * @returns Whether a save is running, the error to show, a way to show one, and the save.
 */
export function useRuleSave({ form, options, editing, resolveCodes, onSaved }: RuleSaveArguments) {
    const write = useWriteRestriction(editing);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const named = (draft: Draft) => ruleInput(draft, form.name.trim() || suggestName(draft, options), { disabled: editing?.disabled });

    const bodyFor = async (): Promise<ProductRestrictionInput | null> => {
        if (form.mode === 'match') return named(matchDraft(form));

        const resolved = await resolveCodes();
        if (resolved.upcs.length === 0 && resolved.noUpc.length === 0) {
            setSaveError(t('None of these codes names a product your distributors carry.'));
            return null;
        }

        return named(listDraft(form, resolved));
    };

    const save = async () => {
        setIsSaving(true);
        setSaveError(null);

        try {
            const body = await bodyFor();
            if (body !== null && (await write(body))) onSaved();
        } catch (failure) {
            setSaveError(explainFailure(failure, t('Could not save this exclusion.')));
        } finally {
            setIsSaving(false);
        }
    };

    return { isSaving, saveError, setSaveError, save };
}
