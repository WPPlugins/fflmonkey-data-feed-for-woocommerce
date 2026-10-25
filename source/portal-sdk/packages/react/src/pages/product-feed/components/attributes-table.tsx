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

import type { SpecificationRow } from '../lib/specifications';

/**
 * Every specification as one list flowing into two columns; a long value takes the full column.
 *
 * @param props The rows, label and value, in order.
 * @returns The list's markup, or null when there are no rows.
 */
export function AttributesTable({ rows }: { rows: SpecificationRow[] }) {
    if (rows.length === 0) return null;

    return (
        <dl className="pf-specs">
            {rows.map(([label, value]) => (
                <div
                    key={label}
                    className={`pf-spec${value.length > 40 ? ' is-long' : ''}`}
                >
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
