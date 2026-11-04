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

/** One picked value on an axis: a category or class id, or a distributor slug. */
export type TriggerValue = number | string;

/** One thing the picker offers. */
export type TriggerOption = {
    value: TriggerValue;
    /** What the merchant reads. */
    label: string;
    /** Extra text the search matches, such as a category's root-to-leaf path. */
    searchText?: string;
    /** Tree indentation level; 0 renders flush. */
    depth?: number;
    /** Short flags rendered beside the label: 'FFL', 'NFA', 'Ammo'. */
    badges?: string[];
    /** Named only by a set that already holds it, never offered as a new choice. */
    isOff?: boolean;
};
