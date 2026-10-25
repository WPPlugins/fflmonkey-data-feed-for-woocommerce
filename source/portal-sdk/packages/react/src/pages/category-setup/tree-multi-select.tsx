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

import Select, { type MultiValue } from 'react-select';

import { TreeOptionRow } from './tree-select-parts';
import { TreeSelectContext, useTreeSelect, type TreeOption } from './use-tree-select';
import { t } from '../../i18n/index';

type TreeMultiSelectProps = {
    inputId?: string;
    ariaLabel: string;
    values: readonly string[];
    options: readonly TreeOption[];
    placeholder: string;
    /** False where the options carry no product counts. */
    hasCounts?: boolean;
    onChange: (values: string[]) => void;
};

/** The category tree picker for several choices, read-only: branches open with their arrows, a search shows paths, nothing can be made. */
export function TreeMultiSelect({ inputId, ariaLabel, values, options, placeholder, hasCounts = true, onChange }: TreeMultiSelectProps) {
    const tree = useTreeSelect(options, values);

    return (
        <TreeSelectContext.Provider value={{ open: tree.open, toggle: tree.toggle, hasCounts }}>
            <Select<TreeOption, true>
                isMulti
                inputId={inputId}
                aria-label={ariaLabel}
                className="ts-rs cs-select"
                classNamePrefix="ts-rs"
                options={options}
                value={tree.selectedMany}
                placeholder={placeholder}
                isClearable
                closeMenuOnSelect={false}
                hideSelectedOptions={false}
                getOptionValue={(option: TreeOption) => option.value}
                getOptionLabel={(option: TreeOption) => option.name}
                filterOption={tree.filterOption}
                onChange={(picked: MultiValue<TreeOption>) => onChange(picked.map(option => option.value))}
                components={{ Option: TreeOptionRow }}
                noOptionsMessage={() => t('No category has that name.')}
            />
        </TreeSelectContext.Provider>
    );
}
