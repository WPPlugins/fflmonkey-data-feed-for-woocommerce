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

import {
    EXAMPLE_COST,
    EXAMPLE_MAP,
    ROUNDING_CHOICES,
    roundingOf,
    usd,
    walkExamplePrice,
    type ExamplePrice,
    type StorePricingDraft,
} from './store-pricing-model';
import { t } from '../../i18n/index';

/** One line of the preview card: a step of the price, and the amount it shows. */
export type PreviewLine = { kind: 'cost' | 'markup' | 'rounding' | 'floor'; label: string; amount: string };

/** The preview card: how the example's price is made, what it sells at, and how its MAP bore on it. */
export type PricePreview = { lines: PreviewLine[]; sells: string; note: string };

/**
 * The example price through the draft's markup, price ending and MAP floor, as the preview card shows it.
 *
 * @param draft The box's draft.
 * @returns The card's lines, the price it sells at, and the note on its MAP.
 */
export function pricePreview(draft: StorePricingDraft): PricePreview {
    const example = walkExamplePrice(draft.margin, roundingOf(draft), draft.floor);

    return {
        lines: previewLines(draft, example),
        sells: usd(example.sells),
        note: mapNote(example),
    };
}

/**
 * What you pay, then each step that changed the price.
 *
 * @param draft The box's draft.
 * @param example The example walked through the draft.
 * @returns The lines, in the order the price is built.
 */
function previewLines(draft: StorePricingDraft, example: ExamplePrice): PreviewLine[] {
    const lines: PreviewLine[] = [{ kind: 'cost', label: t('You pay'), amount: usd(EXAMPLE_COST) }];
    const markupCents = centsBetween(EXAMPLE_COST, example.marked);
    const roundingCents = centsBetween(example.marked, example.rounded);
    const floorCents = centsBetween(example.rounded, example.sells);

    if (markupCents !== 0) {
        lines.push({ kind: 'markup', label: t('{percent}% markup', { percent: Number.parseFloat(draft.margin) }), amount: signedUsd(markupCents) });
    }

    if (roundingCents !== 0) lines.push({ kind: 'rounding', label: roundingLabel(draft.choice), amount: signedUsd(roundingCents) });
    if (floorCents !== 0) lines.push({ kind: 'floor', label: t('Raised to MAP'), amount: signedUsd(floorCents) });

    return lines;
}

/**
 * How the example's MAP bore on the price it sells at.
 *
 * @param example The example walked through the draft.
 * @returns The note.
 */
function mapNote(example: ExamplePrice): string {
    const amount = usd(EXAMPLE_MAP);

    if (example.isRaised) return t('Under its {amount} MAP, so it is raised to it.', { amount });
    if (example.isUnderMap) return t('Under its {amount} MAP. The floor is off, so it sells under it.', { amount });

    return t('Above its {amount} MAP, so the floor does not change it.', { amount });
}

/**
 * The rounding line's name: the chosen ending's, or Price ending for one typed under Other.
 *
 * @param choice The chosen rounding.
 * @returns The name.
 */
function roundingLabel(choice: string): string {
    const named = ROUNDING_CHOICES.find(ending => ending.value === choice);

    return named === undefined ? t('Price ending') : t(named.label);
}

/**
 * The change between two amounts, in whole cents.
 *
 * @param from The amount before.
 * @param to The amount after.
 * @returns The cents added, negative for cents taken off.
 */
function centsBetween(from: number, to: number): number {
    return Math.round(to * 100) - Math.round(from * 100);
}

/**
 * A change in dollars with its sign: a plus for cents added, a minus for cents taken off.
 *
 * @param cents The change, in cents.
 * @returns The change, such as "+ $0.99" or "− $2.15".
 */
function signedUsd(cents: number): string {
    return `${cents < 0 ? '−' : '+'} ${usd(Math.abs(cents) / 100)}`;
}
