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

import type { MouseEvent } from 'react';
import { components, type OptionProps, type SingleValueProps } from 'react-select';

import { useTreeSelectState, type TreeOption } from './use-tree-select';
import { t } from '../../i18n/index';

/**
 * A menu row: indented under its parent with an arrow that opens its branch, or its whole path while searching; its count, or "(New)" for one to make.
 *
 * @param props What react-select hands its Option slot.
 * @returns The row.
 */
export function TreeOptionRow(props: OptionProps<TreeOption, boolean>) {
    const state = useTreeSelectState();
    const option = props.data;
    const isSearching = props.selectProps.inputValue.trim() !== '';

    if (option.isCreate) return <components.Option {...props}>{props.children}</components.Option>;

    return (
        <components.Option {...props}>
            <span className="cs-option" style={{ paddingLeft: isSearching ? 0 : option.depth * 16 }}>
                {!isSearching && <BranchArrow option={option} isOpen={state.open.has(option.value)} onToggle={state.toggle} />}
                <OptionName option={option} text={isSearching ? option.path : option.name} />
            </span>
        </components.Option>
    );
}

/**
 * The chosen category in the closed picker, with a pencil to rename it when it is a new one.
 *
 * @param props What react-select hands its SingleValue slot.
 * @returns The value.
 */
export function TreeSingleValue(props: SingleValueProps<TreeOption, false>) {
    const { onRename } = useTreeSelectState();
    const option = props.data;

    return (
        <components.SingleValue {...props}>
            <span className="cs-value">
                <OptionName option={option} text={option.path} />
                {option.isNew && onRename && (
                    <button
                        type="button"
                        className="cs-rename"
                        aria-label={t('Rename {name}', { name: option.name })}
                        onMouseDown={stopEvent}
                        onClick={event => {
                            stopEvent(event);
                            onRename(option.value);
                        }}
                    >
                        <PencilIcon />
                    </button>
                )}
            </span>
        </components.SingleValue>
    );
}

/** The arrow that opens a branch without picking it; a leaf gets the same space empty. */
function BranchArrow({ option, isOpen, onToggle }: { option: TreeOption; isOpen: boolean; onToggle: (value: string) => void }) {
    if (!option.hasChildren) return <span className="cs-arrow" aria-hidden="true" />;

    return (
        <button
            type="button"
            className="cs-arrow"
            aria-expanded={isOpen}
            aria-label={isOpen ? t('Hide what is under {name}', { name: option.name }) : t('Show what is under {name}', { name: option.name })}
            onMouseDown={stopEvent}
            onClick={event => {
                stopEvent(event);
                onToggle(option.value);
            }}
        >
            ›
        </button>
    );
}

/** A category's name, then its count, or "(New)" in green for one the store will make; no count where the picker has none. */
function OptionName({ option, text }: { option: TreeOption; text: string }) {
    const { hasCounts = true } = useTreeSelectState();

    if (!option.isNew && !hasCounts) return <span className="cs-name">{text}</span>;

    return (
        <span className={option.isNew ? 'cs-name is-new' : 'cs-name'}>
            {text}{' '}
            <span className="cs-count">({option.isNew ? t('New') : option.count.toLocaleString('en-US')})</span>
        </span>
    );
}

/** A pencil, drawn. */
function PencilIcon() {
    return (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z" />
            <path d="m15 5 4 4" />
        </svg>
    );
}

/**
 * Keeps a click on a row's own button from picking the row or opening the menu.
 *
 * @param event The mouse event.
 */
function stopEvent(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
}
