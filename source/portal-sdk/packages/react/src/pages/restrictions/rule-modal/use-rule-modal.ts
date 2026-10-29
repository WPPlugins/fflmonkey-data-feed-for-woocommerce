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

import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { flushSync } from 'react-dom';

import type { ProductRestriction } from '../api';
import { suggestName } from '../exclusion';
import { codesFromCsv } from '../csv-import-model';
import { parseCodes } from '../paste-model';
import { useExclusionOptions } from '../use-exclusion-options';
import {
    blankCondition,
    formFrom,
    isConditionComplete,
    listDraft,
    matchDraft,
    newForm,
    nextField,
    type Condition,
    type FieldId,
    type RuleForm,
    type RuleMode,
} from './rule-model';
import { keptWords, listCountWords, matchCountWords, missingWords, stockHintWords } from './rule-words';
import { useCodeLookup } from './use-code-lookup';
import { useRuleCount } from './use-rule-count';
import { useRuleSave } from './use-rule-save';
import { t } from '../../../i18n/index';

/** Everything the modal's view reads and calls. */
export type RuleModalState = ReturnType<typeof useRuleModal>;

/**
 * The exclusion modal: the form, what it would leave out, whether it has changes not saved, and the save.
 *
 * @param editing The saved exclusion to change, or null for a new one.
 * @param onSaved Called once the exclusion is saved.
 * @param onDirtyChange Told whether the form has changes not saved.
 * @returns The form's state, its words, and the ways it changes.
 */
export function useRuleModal(editing: ProductRestriction | null, onSaved: () => void, onDirtyChange: (isDirty: boolean) => void) {
    const { options, isLoading: areOptionsLoading } = useExclusionOptions();
    const [form, setForm] = useState<RuleForm>(() => (editing ? formFrom(editing) : newForm()));
    const unsaved = useReportUnsaved(form, onDirtyChange);
    const isList = form.mode === 'list';
    const codes = parseCodes(form.codes);
    const lookup = useCodeLookup(isList ? codes : []);
    const draft = matchDraft(form);
    const isMatchReady = form.conditions.length > 0 && form.conditions.every(isConditionComplete);
    const count = useRuleCount(draft, !isList && isMatchReady, editing?.id ?? null);
    // Saved: clear the changes first, or the modal's own close back to the list is asked about.
    const afterSave = () => {
        unsaved.markSaved();
        onSaved();
    };
    const saving = useRuleSave({ form, options, editing, resolveCodes: lookup.resolve, onSaved: afterSave });

    const change = (next: Partial<RuleForm>) => {
        saving.setSaveError(null);
        setForm(previous => ({ ...previous, ...next }));
    };

    const setCondition = (index: number, next: Condition) =>
        change({ conditions: form.conditions.map((condition, other) => (other === index ? next : condition)) });

    const addCondition = () => {
        const field = nextField(form.conditions);
        if (field !== null) change({ conditions: [...form.conditions, blankCondition(field)] });
    };

    const chooseCsv = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;

        try {
            change({ codes: [form.codes.trim(), ...codesFromCsv(await file.text())].filter(Boolean).join('\n') });
        } catch {
            saving.setSaveError(t('That file could not be read.'));
        }
    };

    return {
        form,
        options,
        areOptionsLoading,
        isEditing: editing !== null,
        isSaving: saving.isSaving,
        saveError: saving.saveError,
        canSave: !saving.isSaving && (isList ? codes.length > 0 : isMatchReady),
        canAddCondition: nextField(form.conditions) !== null,
        suggestedName: suggestName(isList && lookup.resolved ? listDraft(form, lookup.resolved) : draft, options),
        countWords: isList ? listCountWords(codes, lookup.resolved, lookup.hasFailed) : matchCountWords(isMatchReady, count),
        missingWords: isList ? missingWords(lookup.resolved) : '',
        stockHint: isList ? '' : stockHintWords(form.conditions),
        keptWords: keptWords(form, options),
        setMode: (mode: RuleMode) => change({ mode }),
        setName: (name: string) => change({ name }),
        setCodes: (text: string) => change({ codes: text }),
        setCondition,
        setField: (index: number, field: FieldId) => setCondition(index, blankCondition(field)),
        addCondition,
        removeCondition: (index: number) => change({ conditions: form.conditions.filter((_condition, other) => other !== index) }),
        chooseCsv: (event: ChangeEvent<HTMLInputElement>) => void chooseCsv(event),
        save: () => void saving.save(),
    };
}

/**
 * Whether the form differs from how the modal opened, told to the screen as it changes, and false once the modal is gone.
 *
 * @param form The form now.
 * @param onDirtyChange Told whether it differs.
 * @returns `markSaved`, which takes the form as saved and commits that at once, before the modal closes itself.
 */
function useReportUnsaved(form: RuleForm, onDirtyChange: (isDirty: boolean) => void) {
    const [saved, setSaved] = useState(form);
    const latest = useRef(form);
    const isDirty = JSON.stringify(form) !== JSON.stringify(saved);

    useLayoutEffect(() => {
        latest.current = form;
    });

    useLayoutEffect(() => {
        onDirtyChange(isDirty);

        return () => onDirtyChange(false);
    }, [isDirty, onDirtyChange]);

    return { markSaved: () => flushSync(() => setSaved(latest.current)) };
}
