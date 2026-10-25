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

import { components, type MultiValueGenericProps, type OptionProps } from 'react-select';

import type { TriggerOption } from './trigger-option';

/**
 * A menu row: indented to its depth in the tree, with its flags beside it.
 *
 * @param props What react-select hands its Option slot.
 * @returns The row.
 */
export function TriggerOptionRow(props: OptionProps<TriggerOption, true>) {
    const { label, depth = 0, badges } = props.data;
    return (
        <components.Option {...props}>
            <span style={{ paddingLeft: depth * 14 }}>{label}</span>
            {badges?.map(badge => (
                <span key={badge} className="ts-rs__badge">
                    {badge}
                </span>
            ))}
        </components.Option>
    );
}

/**
 * A selected chip's label, with its badges beside it.
 *
 * @param props What react-select hands its MultiValueLabel slot; its `data` is untyped there.
 * @returns The chip label.
 */
export function TriggerChipLabel(props: MultiValueGenericProps<TriggerOption, true>) {
    const { label, badges } = props.data as TriggerOption;
    return (
        <components.MultiValueLabel {...props}>
            {label}
            {badges?.map(badge => (
                <span key={badge} className="ts-rs__badge">
                    {badge}
                </span>
            ))}
        </components.MultiValueLabel>
    );
}
