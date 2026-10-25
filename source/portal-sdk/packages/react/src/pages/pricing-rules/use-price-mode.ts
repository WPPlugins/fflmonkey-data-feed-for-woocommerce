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

import type { PricingRule } from './api';
import { priceFields, simplePriceOf } from './price-shape';
import {
    advancedDraftOf,
    NEW_RULE,
    priceFromAdvanced,
    priceFromSimple,
    simpleDraftOf,
    simpleFromAdvanced,
    type AdvancedDraft,
    type SimpleDraft,
} from './rule-drafts';

/** Which controls the price is written with. */
export type PriceModeName = 'simple' | 'advanced';

/** What `usePriceMode` returns. */
export type PriceMode = ReturnType<typeof usePriceMode>;

/**
 * "What should they sell at?": the simple sentence or the advanced controls, and the switch between them.
 *
 * @param initial The rule being edited, or null for a new one.
 * @returns The mode, both drafts, the price they describe, and the handlers.
 */
export function usePriceMode(initial: PricingRule | null) {
    const initialSimple = initial ? simplePriceOf(initial) : NEW_RULE;
    const [mode, setMode] = useState<PriceModeName>(initialSimple === null ? 'advanced' : 'simple');
    const [simple, setSimple] = useState<SimpleDraft>(() => simpleDraftOf(initialSimple ?? NEW_RULE));
    const [advanced, setAdvanced] = useState<AdvancedDraft>(() =>
        advancedDraftOf(initial ?? priceFields(NEW_RULE)),
    );

    const priced = mode === 'simple' ? priceFromSimple(simple) : priceFromAdvanced(advanced);
    const backToSimple = simpleFromAdvanced(advanced);

    const toAdvanced = () => {
        if (priced.fields) setAdvanced(advancedDraftOf(priced.fields));
        setMode('advanced');
    };

    const toSimple = () => {
        if (backToSimple === null) return;
        setSimple(simpleDraftOf(backToSimple));
        setMode('simple');
    };

    return {
        mode,
        simple,
        advanced,
        fields: priced.fields,
        problem: priced.problem,
        canReturnToSimple: backToSimple !== null,
        patchSimple: (patch: Partial<SimpleDraft>) => setSimple({ ...simple, ...patch }),
        patchAdvanced: (patch: Partial<AdvancedDraft>) => setAdvanced({ ...advanced, ...patch }),
        toAdvanced,
        toSimple,
    };
}
