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
import CreatableSelect from 'react-select/creatable';

import { TreeOptionRow, TreeSingleValue } from './tree-select-parts';
import { TreeSelectContext, useTreeSelect, type TreeOption } from './use-tree-select';
import { t } from '../../i18n/index';

type TreeSelectProps = {
    inputId: string;
    value: string | null;
    options: readonly TreeOption[];
    placeholder: string;
    /** Marks an empty picker as a choice still to make. */
    isWarning?: boolean;
    /** Clearing the picker is a choice: "follow the category above", or "top level". */
    isClearable?: boolean;
    onChange: (value: string | null) => void;
    /** Typing a name no category has offers to make it. */
    onCreate?: (name: string) => void;
    /** The pencil beside a new category. */
    onRename?: (value: string) => void;
};

/** A picker over a category tree: branches open with their arrows, a search shows paths, and a new category can be made or renamed. */
export function TreeSelect({ inputId, value, options, placeholder, isWarning = false, isClearable = false, onChange, onCreate, onRename }: TreeSelectProps) {
    const tree = useTreeSelect(options, value);
    const shared = {
        inputId,
        className: ['ts-rs cs-select', isWarning && value === null ? 'is-empty' : '', tree.selected?.isNew ? 'is-new' : ''].filter(Boolean).join(' '),
        classNamePrefix: 'ts-rs',
        options,
        value: tree.selected,
        placeholder,
        isClearable,
        getOptionValue: (option: TreeOption) => option.value,
        getOptionLabel: (option: TreeOption) => option.createLabel ?? option.name,
        filterOption: tree.filterOption,
        onChange: (option: TreeOption | null) => onChange(option?.value ?? null),
        components: { Option: TreeOptionRow, SingleValue: TreeSingleValue },
        noOptionsMessage: () => t('No category has that name.'),
    };

    return (
        <TreeSelectContext.Provider value={{ open: tree.open, toggle: tree.toggle, onRename }}>
            {onCreate ? (
                <CreatableSelect<TreeOption, false>
                    {...shared}
                    formatCreateLabel={name => t('Create “{name}”', { name })}
                    getNewOptionData={(name, createLabel) => createRow(name, createLabel)}
                    onCreateOption={onCreate}
                />
            ) : (
                <Select<TreeOption, false> {...shared} />
            )}
        </TreeSelectContext.Provider>
    );
}

/**
 * The row that offers to make a category from what was typed.
 *
 * @param name What was typed.
 * @param createLabel What the row says, such as Create “Holsters”.
 * @returns The row.
 */
function createRow(name: string, createLabel: ReactNode): TreeOption {
    return { value: `create:${name}`, name, createLabel: String(createLabel), parent: null, depth: 0, path: name, count: 0, isNew: true, hasChildren: false, isCreate: true };
}
