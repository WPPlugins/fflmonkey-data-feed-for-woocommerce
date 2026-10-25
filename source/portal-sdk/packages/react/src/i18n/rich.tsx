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

import { Fragment, type ReactNode } from 'react';

import { t } from '../../../core/src/index';

/**
 * A phrase in the merchant's language with elements in its placeholders, such as a link inside a sentence.
 *
 * @param english The phrase in English, with `{name}` placeholders.
 * @param nodes What each placeholder shows: an element, or text.
 * @returns The phrase, as nodes.
 */
export function tNodes(english: string, nodes: Readonly<Record<string, ReactNode>>): ReactNode {
    return t(english)
        .split(/(\{\w+\})/)
        .filter(part => part !== '')
        .map((part, index) => {
            const name = /^\{(\w+)\}$/.exec(part)?.[1];

            return <Fragment key={index}>{name !== undefined && name in nodes ? nodes[name] : part}</Fragment>;
        });
}
