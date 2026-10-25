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

import type { CSSProperties } from 'react';

/** One column of a loading table: how wide its bar is (a list cycles row by row), how tall, and the classes on its cell and bar. */
export type SkeletonColumn = {
    width?: number | string | readonly (number | string)[];
    height?: number;
    cellClassName?: string;
    barClassName?: string;
};

type SkeletonBarProps = {
    width?: number | string;
    height?: number;
    className?: string;
};

/**
 * A shimmering bar where words or a control will be. Hidden from screen readers by whatever holds it.
 *
 * @param props How wide and tall it is, and any further class.
 * @returns The bar.
 */
export function SkeletonBar({ width, height, className }: SkeletonBarProps) {
    const style: CSSProperties | undefined = width === undefined && height === undefined ? undefined : { width, height };

    return <span className={className ? `cs-shimmer ${className}` : 'cs-shimmer'} style={style} />;
}

type SkeletonRowsProps = {
    columns: readonly SkeletonColumn[];
    rows?: number;
    rowClassName?: string;
};

/**
 * A table's body while its rows load, under the table's real header: one bar a cell, sized like the real rows.
 *
 * @param props The columns' bars, how many rows, and the class on each row.
 * @returns The body, hidden from screen readers.
 */
export function SkeletonRows({ columns, rows = 5, rowClassName }: SkeletonRowsProps) {
    return (
        <tbody aria-hidden="true">
            {Array.from({ length: rows }, (_, rowIndex) => (
                <tr key={rowIndex} className={rowClassName}>
                    {columns.map((column, columnIndex) => (
                        <td key={columnIndex} className={column.cellClassName}>
                            <SkeletonBar width={widthFor(column.width, rowIndex)} height={column.height} className={column.barClassName} />
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    );
}

/**
 * What screen readers hear while a part of the page loads.
 *
 * @param props The words.
 * @returns The status line, out of sight.
 */
export function LoadingStatus({ label }: { label: string }) {
    return (
        <p className="cs-sr" role="status">
            {label}
        </p>
    );
}

/**
 * A column's width for one row: the width itself, or the list's entry for that row, round again.
 *
 * @param width The column's width or widths.
 * @param rowIndex The row.
 * @returns The width, or undefined to leave it to the stylesheet.
 */
function widthFor(width: SkeletonColumn['width'], rowIndex: number): number | string | undefined {
    if (Array.isArray(width)) return width.length > 0 ? width[rowIndex % width.length] : undefined;

    return width as number | string | undefined;
}
