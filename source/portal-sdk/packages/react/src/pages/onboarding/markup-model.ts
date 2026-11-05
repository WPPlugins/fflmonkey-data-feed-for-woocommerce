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

import { applyRounding } from '../../lib/price-rounding';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';
import type { LicenseSettingRow } from '../settings/api';

/** The markup percentages offered as buttons. */
export const PRESETS = [15, 20, 25, 30, 40];

/** The price endings on offer, as `price_rounding` values: an ending under 1 rounds up to it, `1` is the nearest dollar. */
export const ENDINGS = [
    { value: '0.99', label: '.99' },
    { value: '0.95', label: '.95' },
    { value: '0.90', label: '.90' },
    { value: '1', label: '.00' },
] as const;

/** One of the endings on offer. */
export type Ending = (typeof ENDINGS)[number]['value'];

/** What the merchant chose in the markup step and saved; null for a field left as the store had it. */
export type SavedMarkup = { percent: string | null; ending: Ending | null };

/** What the licence already stores for the step's two fields. */
export type StoredMarkup = {
    /** The stored default margin as the step shows it; null when none is stored or it is not a markup the step takes. */
    percent: string | null;
    /** The stored price rounding as it is; null when none is stored. */
    rounding: string | null;
    /** The offered ending the stored rounding is; null when none is stored or it is another rounding. */
    ending: Ending | null;
};

/** The markup the step starts from when the store has none. */
export const DEFAULT_PERCENT = '25';

/** The ending the step starts from when the store rounds no way yet. */
export const DEFAULT_ENDING: Ending = '0.99';

/** The worked example: a pistol every gun shop sells, at a plausible dealer cost. */
export const SAMPLE = {
    name: 'Glock 19 Gen6, 9mm',
    cost: 449,
    imageUrl: 'https://cdn.fflmonkey.com/ae/ae4d2718060224d92bcdda55847c5d09f489366fae2d8d10095d9c00dc19fad0_thumb.webp',
};

/**
 * Whether a markup can be saved: a number from 0 to 999.
 *
 * @param percent The markup as a number.
 * @returns True when it can be saved.
 */
export function isValidPercent(percent: number): boolean {
    return Number.isFinite(percent) && percent >= 0 && percent <= 999;
}

/**
 * What is wrong with a typed markup, in the merchant's words.
 *
 * @param percent The markup as typed.
 * @returns The problem to show beside the field; null while it is empty or can be saved.
 */
export function percentProblem(percent: string): string | null {
    if (percent.trim() === '' || isValidPercent(Number.parseFloat(percent))) return null;

    return t('Enter a markup from 0 to 999%.');
}

/**
 * Whether the typed markup is one of the preset buttons.
 *
 * @param percent The markup as typed.
 * @returns True when a preset matches it.
 */
export function isPreset(percent: string): boolean {
    return PRESETS.some(preset => String(preset) === percent);
}

/**
 * What the sample sells for under the markup and the rounding.
 *
 * @param percent The markup as a number.
 * @param rounding The price ending chosen, or the store's own rounding when it is not one on offer.
 * @returns The sample's selling price.
 */
export function samplePrice(percent: number, rounding: string | null): number {
    return applyRounding(Math.round(SAMPLE.cost * (100 + percent)) / 100, rounding);
}

/**
 * The markup as the licence's `default_margin` setting, the decimal string the Pricing rules tab's Default margin stores.
 *
 * @param percent The markup as a number.
 * @returns The setting's value.
 */
export function marginSettingValue(percent: number): string {
    return String(percent);
}

/**
 * The markup the licence's settings already hold, for the step to start from after a reload.
 *
 * @param settings The licence's settings, or undefined before they load.
 * @returns The stored markup, rounding and ending.
 */
export function storedMarkupOf(settings: LicenseSettingRow[] | undefined): StoredMarkup {
    const stored = (key: string): string | null => {
        const value = settings?.find(setting => setting.key === key && setting.is_set)?.value;

        return value === undefined || value === null ? null : String(value).trim();
    };
    const margin = Number.parseFloat(stored('default_margin') ?? '');
    const rounding = stored('price_rounding');
    const roundingNumber = Number.parseFloat(rounding ?? '');

    return {
        percent: isValidPercent(margin) ? String(margin) : null,
        rounding,
        ending: ENDINGS.find(option => Number.parseFloat(option.value) === roundingNumber)?.value ?? null,
    };
}

/**
 * The settings a save sends: a field the merchant changed in this step, or one the store has nothing for; never a stored one left alone.
 *
 * @param chosen What the merchant chose in this step; null for a field left alone.
 * @param stored What the licence stores.
 * @param percent The markup shown, as a number.
 * @returns The settings to write, in order.
 */
export function markupWrites(chosen: SavedMarkup, stored: StoredMarkup, percent: number): Array<{ key: string; value: string }> {
    const writes: Array<{ key: string; value: string }> = [];
    const ending = chosen.ending ?? (stored.rounding === null ? DEFAULT_ENDING : null);

    if (chosen.percent !== null || stored.percent === null) writes.push({ key: 'default_margin', value: marginSettingValue(percent) });
    if (ending !== null) writes.push({ key: 'price_rounding', value: ending });

    return writes;
}

/**
 * What a refused markup save says.
 *
 * @param error What the save threw.
 * @returns The backend's message, or a plain sentence.
 */
export function markupSaveFailure(error: unknown): string {
    return explainFailure(error, t('Could not save your markup'));
}

/**
 * A dollar amount in words: "$561.99".
 *
 * @param amount The amount.
 * @returns The amount in US dollars.
 */
export function usd(amount: number): string {
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
