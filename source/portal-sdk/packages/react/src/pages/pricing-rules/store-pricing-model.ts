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

import { applyRounding, roundingRule } from '../../lib/price-rounding';
import { PRESETS } from '../onboarding/markup-model';
import type { LicenseSettingRow } from '../settings/api';
import type { PricingRule } from './api';
import { msg, t } from '../../i18n/index';

/** The price endings the Price ending picker offers, each by its full name. */
export const ROUNDING_CHOICES = [
    { value: '0.99', label: msg('End in .99') },
    { value: '0.95', label: msg('End in .95') },
    { value: '0.90', label: msg('End in .90') },
    { value: '1', label: msg('Nearest $1') },
    { value: '5', label: msg('Nearest $5') },
    { value: '', label: msg("Don't round") },
] as const;

/** The choice for a rounding value none of the named choices covers. */
export const OTHER_ROUNDING = 'other';

/** The choice for a markup none of the presets names. */
export const OTHER_MARGIN = 'other';

/** One choice in a picker of the Your markup box. */
export type PricingChoice = { value: string; label: string };

/** One round price a merchant can follow, taken through the three settings. */
export const EXAMPLE_COST = 500;
export const EXAMPLE_MAP = 599;

/**
 * The first rule that is on and names every product: no product filters, no price range, no MAP or MSRP condition. While
 * one is, the default margin prices nothing.
 *
 * @param rules The licence's rules in order, or undefined before they load.
 * @returns The rule, or null when the default margin is in use.
 */
export function ruleForEveryProduct(rules: readonly PricingRule[] | undefined): PricingRule | null {
    return rules?.find(rule => !rule.disabled && namesEveryProduct(rule)) ?? null;
}

/**
 * Whether a rule names every product.
 *
 * @param rule The rule.
 * @returns True when nothing narrows it.
 */
function namesEveryProduct(rule: PricingRule): boolean {
    const filters = [rule.categories, rule.manufacturers, rule.product_classes, rule.distributors, rule.upcs];

    return filters.every(filter => filter.length === 0)
        && rule.from_price === null
        && rule.to_price === null
        && !rule.apply_only_when_has_map
        && !rule.apply_only_when_has_msrp;
}

/** The three settings as the server holds them. */
export type StoredPricing = { margin: string; rounding: string; floor: boolean; floorChosen: boolean };

/** What the card shows. Rounding is a choice plus the Other box. */
export type StorePricingDraft = { margin: string; choice: string; other: string; floor: boolean };

/** The example after the markup and after the rounding, what it sells at, and how the MAP floor bore on it. */
export type ExamplePrice = {
    marked: number;
    rounded: number;
    sells: number;
    isRaised: boolean;
    isUnderMap: boolean;
};

/**
 * The Markup on your cost picker's choices: the setup's presets, then Other.
 *
 * @returns The choices, in order.
 */
export function marginChoices(): PricingChoice[] {
    return [...PRESETS.map(preset => ({ value: String(preset), label: `${preset}%` })), { value: OTHER_MARGIN, label: t('Other') }];
}

/**
 * The Price ending picker's choices: each named ending, then Other.
 *
 * @returns The choices, in order.
 */
export function roundingChoices(): PricingChoice[] {
    return [...ROUNDING_CHOICES.map(choice => ({ value: choice.value, label: t(choice.label) })), { value: OTHER_ROUNDING, label: t('Other') }];
}

/**
 * The choice the Markup on your cost picker shows.
 *
 * @param margin The margin as typed.
 * @param isOtherPicked Whether the merchant picked Other, or typed in its box, since a preset was last chosen.
 * @returns The preset the margin is, or Other.
 */
export function shownMarginChoice(margin: string, isOtherPicked: boolean): string {
    const isPreset = PRESETS.some(preset => String(preset) === margin);

    return isOtherPicked || !isPreset ? OTHER_MARGIN : margin;
}

/**
 * The choice and the Other box for a stored rounding value.
 *
 * @param rounding The stored value, empty for none.
 * @returns A named choice with an empty box, or Other with the value in the box.
 */
export function roundingFields(rounding: string): Pick<StorePricingDraft, 'choice' | 'other'> {
    const isNamed = ROUNDING_CHOICES.some(choice => choice.value === rounding);

    return { choice: isNamed ? rounding : OTHER_ROUNDING, other: isNamed ? '' : rounding };
}

/**
 * The rounding value the draft stands for.
 *
 * @param draft The card's draft.
 * @returns The chosen value, or the Other box trimmed.
 */
export function roundingOf(draft: StorePricingDraft): string {
    return draft.choice === OTHER_ROUNDING ? draft.other.trim() : draft.choice;
}

/**
 * The draft with a price ending chosen. Other opens its box on the rounding there is, so choosing it alone changes nothing.
 *
 * @param draft The box's draft.
 * @param choice The named ending chosen, or Other.
 * @returns The next draft.
 */
export function withRoundingChoice(draft: StorePricingDraft, choice: string): StorePricingDraft {
    if (choice !== OTHER_ROUNDING || draft.choice === OTHER_ROUNDING) return { ...draft, choice };

    return { ...draft, choice, other: roundingOf(draft) };
}

/**
 * The three settings read out of the licence's rows. An unset MAP floor is on.
 *
 * @param settings The licence's settings, or undefined before they load.
 * @returns The stored values as the card compares them.
 */
export function storedPricingOf(settings: LicenseSettingRow[] | undefined): StoredPricing {
    const row = (key: string) => settings?.find(setting => setting.key === key);
    const margin = row('default_margin')?.value;
    const rounding = row('price_rounding')?.value;
    const floor = row('enforce_map_floor');

    return {
        margin: margin != null ? String(margin) : '',
        rounding: roundingRule(rounding) === null ? '' : String(rounding).trim(),
        floor: floor?.value !== false,
        floorChosen: floor?.is_set === true,
    };
}

/**
 * The draft after the server answered: a field still showing the last server value follows the new one, a field the merchant changed keeps theirs.
 *
 * @param draft The draft as it stands.
 * @param was The stored values the draft last followed, or null on the first load.
 * @param stored The stored values now.
 * @returns The next draft.
 */
export function followServer(draft: StorePricingDraft, was: StoredPricing | null, stored: StoredPricing): StorePricingDraft {
    return {
        margin: was === null || draft.margin === was.margin ? stored.margin : draft.margin,
        ...(was === null || roundingOf(draft) === was.rounding ? roundingFields(stored.rounding) : { choice: draft.choice, other: draft.other }),
        floor: was === null || draft.floor === was.floor ? stored.floor : draft.floor,
    };
}

/**
 * Whether saving the draft would change anything: the same three comparisons the save makes to decide what to write.
 *
 * @param draft The card's draft.
 * @param saved The three settings as last saved.
 * @returns True when a setting differs.
 */
export function hasUnsavedPricing(draft: StorePricingDraft, saved: Pick<StoredPricing, 'margin' | 'rounding' | 'floor'>): boolean {
    return draft.margin.trim() !== saved.margin || roundingOf(draft) !== saved.rounding || draft.floor !== saved.floor;
}

/**
 * Why the draft cannot be saved, or null when it can. An empty margin can: it publishes at cost.
 *
 * @param draft The card's draft.
 * @param isMarginUnreadable Whether the margin box holds text the browser cannot read as a number, which it reports as empty.
 * @returns The message to show, or null.
 */
export function draftProblem(draft: StorePricingDraft, isMarginUnreadable: boolean): string | null {
    if (isMarginUnreadable) return t('Enter a markup percentage.');
    if (draft.choice === OTHER_ROUNDING && roundingRule(roundingOf(draft)) === null) {
        return t('Enter a price ending such as 0.49, or a step such as 10.');
    }

    return null;
}

/**
 * The example price walked through margin, rounding and the MAP floor, to the cent and half up at each step.
 *
 * @param margin The margin as typed.
 * @param rounding The rounding value the draft stands for.
 * @param floor Whether the MAP floor is on.
 * @returns The amount after the markup and after the rounding, what it sells at, and how the MAP floor bore on it.
 */
export function walkExamplePrice(margin: string, rounding: string, floor: boolean): ExamplePrice {
    const percent = Number.parseFloat(margin);
    const marked = Number.isFinite(percent) ? Math.round(EXAMPLE_COST * (1 + percent / 100) * 100 + 1e-6) / 100 : EXAMPLE_COST;
    const rounded = applyRounding(marked, rounding);
    const isRaised = floor && rounded < EXAMPLE_MAP;

    return {
        marked,
        rounded,
        sells: isRaised ? EXAMPLE_MAP : rounded,
        isRaised,
        isUnderMap: !floor && rounded < EXAMPLE_MAP,
    };
}

/**
 * An amount in US dollars, as the viewer's locale writes currency.
 *
 * @param amount The amount.
 * @returns The amount with its currency sign.
 */
export function usd(amount: number): string {
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
