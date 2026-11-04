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

import { t } from '../i18n/index';

import type { TriggerOption, TriggerValue } from './trigger-option';

/** What the picker shows for a set of picked values against the options on offer. */
export type TriggerSet = {
    /** One option per picked value, an unknown chip where the list carries none. */
    selected: TriggerOption[];
    /** The options on offer with the unknown chips appended, so each chip has an option behind it. */
    allOptions: TriggerOption[];
    /** True once the list has loaded and offers nothing. */
    hasNoOptions: boolean;
};

/**
 * The chip for a value the option list does not carry. It can still be removed, and survives a save.
 *
 * @param value The picked value with no option behind it.
 * @returns An option that names the value by its id.
 */
export function unknownOption(value: TriggerValue): TriggerOption {
    return { value, label: `#${value}`, badges: [t('not in your catalogue')] };
}

/**
 * What the picker shows: a chip for every picked value, the option list, and whether there is anything to choose.
 *
 * @param values The picked values.
 * @param options The options on offer.
 * @param isLoading Whether the option list is still being fetched.
 * @returns The selected chips, the full option list and the empty flag.
 */
export function describeTriggerSet(values: TriggerValue[], options: TriggerOption[], isLoading: boolean): TriggerSet {
    const byValue = new Map(options.map(option => [String(option.value), option]));
    const selected = values.map(value => byValue.get(String(value)) ?? unknownOption(value));
    const pickedValues = new Set(values.map(String));
    const offered = options.filter(option => !option.isOff || pickedValues.has(String(option.value)));
    const allOptions = [...offered, ...selected.filter(option => !byValue.has(String(option.value)))];

    return { selected, allOptions, hasNoOptions: !isLoading && offered.length === 0 };
}

/**
 * Whether an option matches what was typed: its label, its search text and its badges, case-insensitively.
 *
 * @param option The option to test.
 * @param input What the merchant typed; empty matches everything.
 * @returns True when the option should stay in the list.
 */
export function optionMatchesSearch(option: TriggerOption, input: string): boolean {
    if (!input) return true;
    const haystack = [option.label, option.searchText ?? '', ...(option.badges ?? [])]
        .join(' ')
        .toLowerCase();
    return haystack.includes(input.toLowerCase());
}
