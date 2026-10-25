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

import { DEPARTMENT_ICON_PATHS } from './department-icon-paths';

type DepartmentIconProps = {
    /** Our department's slug. */
    slug: string;
    /** The box's class, which sizes and colours it. */
    className: string;
};

/**
 * A department's icon in its box; a department without one of its own gets Other's.
 *
 * @param props The department's slug and the box's class.
 * @returns The icon.
 */
export function DepartmentIcon({ slug, className }: DepartmentIconProps) {
    return (
        <span className={className} aria-hidden="true">
            <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" focusable="false">
                {(DEPARTMENT_ICON_PATHS[slug] ?? DEPARTMENT_ICON_PATHS.other).map(path => (
                    <path key={path} d={path} />
                ))}
            </svg>
        </span>
    );
}
