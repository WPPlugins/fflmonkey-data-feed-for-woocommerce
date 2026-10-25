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

import { useState, type ChangeEvent } from 'react';

import type { PricingRule } from './api';
import type { ProductScope } from './product-scope';
import { PRICING_FIELDS, isHalfFilled, keptUpcWords, noUpcWords, scopeOf, sentenceOf, type ProductSentence } from './product-sentence-model';
import { codesFromCsv } from '../restrictions/csv-import-model';
import { parseCodes, type Resolved } from '../restrictions/paste-model';
import { blankCondition, nextField, type Condition, type FieldId, type RuleMode } from '../restrictions/rule-modal/rule-model';
import { missingWords } from '../restrictions/rule-modal/rule-words';
import { useCodeLookup } from '../restrictions/rule-modal/use-code-lookup';
import { t } from '../../i18n/index';

/** "Which products?" as the form's markup reads it. */
export type ProductSentenceState = ReturnType<typeof useProductSentence>;

/**
 * "Which products?" asked with the exclusion's sentence: the conditions or the pasted list, what they name, and the edits.
 *
 * @param initial The rule being edited, or null for a new one.
 * @returns The sentence, the scope it names, its words, its edits and the scope to save.
 */
export function useProductSentence(initial: PricingRule | null) {
    const [sentence, setSentence] = useState<ProductSentence>(() => sentenceOf(initial));
    const [problem, setProblem] = useState<string | null>(null);
    const isList = sentence.mode === 'list';
    const lookup = useCodeLookup(isList ? parseCodes(sentence.codes) : []);

    const change = (next: Partial<ProductSentence>) => {
        setProblem(null);
        setSentence(previous => ({ ...previous, ...next }));
    };

    return {
        sentence,
        scope: scopeOf(sentence, lookup.resolved),
        /** The scope as typed, before any lookup, which is what "unsaved" compares. */
        typedScope: scopeOf(sentence, null),
        fields: PRICING_FIELDS,
        canAddCondition: nextField(sentence.conditions, PRICING_FIELDS) !== null,
        missingWords: isList ? [missingWords(lookup.resolved), noUpcWords(lookup.resolved)].filter(Boolean).join(' ') : '',
        keptWords: keptUpcWords(sentence),
        /** Why the last save was refused, or null. */
        problem,
        ...sentenceEdits(sentence, change, setProblem),
        scopeForSave: () => scopeForSave(sentence, lookup.resolve, setProblem),
    };
}

/**
 * The sentence's edits: the tab, a condition, a line added or removed, the pasted list and a CSV.
 *
 * @param sentence The sentence now.
 * @param change Lays a change over the sentence.
 * @param setProblem Shows a problem with the list.
 * @returns The handlers.
 */
function sentenceEdits(sentence: ProductSentence, change: (next: Partial<ProductSentence>) => void, setProblem: (error: string) => void) {
    const setCondition = (index: number, next: Condition) =>
        change({ conditions: sentence.conditions.map((condition, other) => (other === index ? next : condition)) });

    const chooseCsv = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;

        try {
            change({ codes: [sentence.codes.trim(), ...codesFromCsv(await file.text())].filter(Boolean).join('\n') });
        } catch {
            setProblem(t('That file could not be read.'));
        }
    };

    return {
        setMode: (mode: RuleMode) => change({ mode }),
        setCodes: (codes: string) => change({ codes }),
        setCondition,
        setField: (index: number, field: FieldId) => setCondition(index, blankCondition(field)),
        addCondition: () => {
            const field = nextField(sentence.conditions, PRICING_FIELDS);
            if (field !== null) change({ conditions: [...sentence.conditions, blankCondition(field)] });
        },
        removeCondition: (index: number) => change({ conditions: sentence.conditions.filter((_condition, other) => other !== index) }),
        chooseCsv: (event: ChangeEvent<HTMLInputElement>) => void chooseCsv(event),
    };
}

/**
 * The scope a save sends: the conditions as they are, or the pasted list once looked up. Either is refused, with the
 * reason shown, when saving it would price more than the merchant meant: a line half filled in, which would be left out,
 * or a list that names nothing that can be priced, since an empty one prices every product. A saved list kept unchanged
 * saves as it is, even when none of its products is carried any more.
 *
 * @param sentence The sentence.
 * @param resolve Looks the pasted list up, or answers from the last lookup of the same list.
 * @param setProblem Shows why it cannot be saved.
 * @returns The scope, or null when there is nothing to save.
 */
async function scopeForSave(sentence: ProductSentence, resolve: () => Promise<Resolved>, setProblem: (error: string) => void): Promise<ProductScope | null> {
    if (sentence.mode === 'match') {
        if (!sentence.conditions.some(isHalfFilled)) return scopeOf(sentence, null);
        setProblem(t('A condition is half filled in. Finish it, or remove it with ×.'));

        return null;
    }

    if (parseCodes(sentence.codes).length === 0) {
        setProblem(t('Nothing pasted yet.'));

        return null;
    }
    if (sentence.codes === sentence.openedCodes) return scopeOf(sentence, null);

    try {
        const resolved = await resolve();
        if (resolved.upcs.length > 0) return scopeOf(sentence, resolved);
        setProblem(t('None of these codes names a product your distributors carry.'));
    } catch {
        setProblem(t('Could not look those codes up.'));
    }

    return null;
}
