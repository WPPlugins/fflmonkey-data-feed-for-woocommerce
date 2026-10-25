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

import type { ReactNode } from 'react';
import Select from 'react-select';

import { t } from '../i18n/index';

import type { TriggerOption, TriggerValue } from './trigger-option';
import { TriggerChipLabel, TriggerOptionRow } from './trigger-select-slots';
import { describeTriggerSet, optionMatchesSearch } from './trigger-set-model';

export type { TriggerOption, TriggerValue } from './trigger-option';

type TriggerSetEditorProps = {
    /** Associates the control with the row's <label>. */
    inputId: string;
    value: TriggerValue[];
    onChange: (next: TriggerValue[]) => void;
    options: TriggerOption[];
    placeholder: string;
    /** True while the option list is still being fetched. */
    isLoading?: boolean;
    /** Shown under the control when there are no options to offer. */
    emptyHint?: ReactNode;
    help?: ReactNode;
    /** Focus the control and open its menu on mount. */
    autoFocus?: boolean;
};

/**
 * One axis of a pricing rule or a product restriction, picked by name. Every picked value renders a chip.
 *
 * @param props The picked values, the options on offer and the handler for a change.
 * @returns The multi-select with its help and empty hint.
 */
export function TriggerSetEditor({
    inputId,
    value,
    onChange,
    options,
    placeholder,
    isLoading = false,
    emptyHint,
    help,
    autoFocus = false,
}: TriggerSetEditorProps) {
    const triggerSet = describeTriggerSet(value, options, isLoading);

    return (
        <>
            <Select<TriggerOption, true>
                inputId={inputId}
                autoFocus={autoFocus}
                openMenuOnFocus={autoFocus}
                isMulti
                isLoading={isLoading}
                value={triggerSet.selected}
                options={triggerSet.allOptions}
                onChange={next => onChange(next.map(option => option.value))}
                getOptionValue={option => String(option.value)}
                placeholder={triggerSet.hasNoOptions ? t('Nothing to choose from yet') : placeholder}
                classNamePrefix="ts-rs"
                className="ts-rs"
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                components={{ Option: TriggerOptionRow, MultiValueLabel: TriggerChipLabel }}
                filterOption={(candidate, input) => optionMatchesSearch(candidate.data, input)}
            />
            {help && <p className="description">{help}</p>}
            {triggerSet.hasNoOptions && emptyHint && <p className="description">{emptyHint}</p>}
        </>
    );
}
