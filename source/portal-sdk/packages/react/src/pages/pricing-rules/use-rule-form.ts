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

import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { flushSync } from 'react-dom';

import { useTriggerOptions } from '../../components/use-trigger-options';
import { useUnsavedChanges } from '../../shared/use-unsaved-changes';
import { useGetLicenseQuery } from '../license/api';
import type { PricingRule, PricingRuleInput } from './api';
import type { PriceFields } from './price-shape';
import type { ProductScope } from './product-scope';
import { autoNameFor } from './rule-auto-name';
import { ZERO_MARKUP } from './rule-drafts';
import { ruleInputOf } from './rule-input';
import { usePriceMode } from './use-price-mode';
import { useProductSentence } from './use-product-sentence';
import { useRulePreview } from './use-rule-preview';
import { useStoreFootnote } from './use-store-footnote';

/** Saves a rule; calls `beforeLeave` once it is saved, before the page moves on. */
export type SubmitRule = (input: PricingRuleInput, beforeLeave: () => void) => void | Promise<void>;

type RuleFormArguments = {
    initial: PricingRule | null;
    nextSortOrder: number;
    onSubmit: SubmitRule;
    previewDelayMs: number;
};

/**
 * The rule form's state: which products, what price, the name, the live examples, whether the store has chosen a distributor,
 * whether any of it is unsaved, and the submit.
 *
 * @param formArguments The rule being edited, where a new one would sort, the save handler and the preview delay.
 * @returns Everything the form's markup renders from.
 */
export function useRuleForm({ initial, nextSortOrder, onSubmit, previewDelayMs }: RuleFormArguments) {
    const idBase = useId();
    const options = useTriggerOptions();
    const products = useProductSentence(initial);
    const [name, setName] = useState(initial?.name ?? '');
    const price = usePriceMode(initial);
    const autoName = autoNameFor(products.scope, price.fields, options);

    const inputOf = (fields: PriceFields, scope: ProductScope = products.scope): PricingRuleInput =>
        ruleInputOf({ name, autoName: autoNameFor(scope, fields, options), scope, fields, initial, nextSortOrder });

    const previewKey = JSON.stringify({ ...inputOf(price.fields ?? ZERO_MARKUP), name: 'Preview' });
    const preview = useRulePreview(previewKey, initial?.id ?? null, previewDelayMs);
    const footnote = useStoreFootnote(initial?.enforce_map_floor);
    // The licence the shell already loaded, as the Product feed reads it; unknown counts as having distributors.
    const hasNoDistributors = useGetLicenseQuery().currentData?.license.selected_distributors.length === 0;
    const unsaved = useUnsavedRule(entriesKeyOf(name, products.typedScope, price.fields));

    const save = async (fields: PriceFields) => {
        const scope = await products.scopeForSave();
        if (scope !== null) await onSubmit(inputOf(fields, scope), unsaved.markSaved);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (price.fields !== null) void save(price.fields);
    };

    return { idBase, options, products, name, setName, autoName, price, preview, hasNoDistributors, footnote, submit };
}

/**
 * Whether the form differs from how it opened or was last saved, guarded against leaving while it does.
 *
 * @param entries The form's entries now, from `entriesKeyOf`.
 * @returns `markSaved`, which takes the entries as saved and commits that at once, so the save's own move away is not asked about.
 */
function useUnsavedRule(entries: string) {
    const [saved, setSaved] = useState(entries);
    const latest = useRef(entries);

    useLayoutEffect(() => {
        latest.current = entries;
    }, [entries]);

    useUnsavedChanges(entries !== saved);

    return { markSaved: () => flushSync(() => setSaved(latest.current)) };
}

/**
 * The form's entries as a save reads them, so the same rule typed two ways is one value. The auto name and the rule's place
 * are left out: one follows from the rest and the vocabularies loading in, the other from the list.
 *
 * @param name The name as typed.
 * @param scope The products the rule names.
 * @param fields The price, or null while it cannot be read.
 * @returns Equal strings for equal entries.
 */
function entriesKeyOf(name: string, scope: ProductScope, fields: PriceFields | null): string {
    const input = ruleInputOf({ name, autoName: '', scope, fields: fields ?? ZERO_MARKUP, initial: null, nextSortOrder: 0 });

    return JSON.stringify({ ...input, isPriced: fields !== null });
}
