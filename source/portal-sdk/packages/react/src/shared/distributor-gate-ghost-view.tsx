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

/** The shape of the page behind the gate: rows of a table, or the tiles of departments. */
export type GhostShape = 'rows' | 'tiles';

const ROW_WIDTHS = [34, 41, 48, 55, 62, 39, 46, 53, 37, 44, 51, 58, 42, 49, 36, 47];
const TILE_COUNT = 30;

/**
 * The page drawn faded behind the gate, as bars in place of words. Decoration only.
 *
 * @param props       The shape.
 * @param props.shape Rows of a table, or tiles.
 * @returns The faded page.
 */
export function DistributorGateGhostView({ shape }: { shape: GhostShape }) {
    if (shape === 'tiles') {
        return (
            <div className="ffl-gate__ghost" aria-hidden="true">
                <div className="ffl-gate__bar ffl-gate__bar--title" />
                <div className="ffl-gate__tiles">
                    {Array.from({ length: TILE_COUNT }, (_, index) => (
                        <div key={index} className="ffl-gate__tile">
                            <div className="ffl-gate__bar" style={{ width: '70%' }} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="ffl-gate__ghost" aria-hidden="true">
            <div className="ffl-gate__head" />
            {ROW_WIDTHS.map((width, index) => (
                <div key={index} className="ffl-gate__row">
                    <div className="ffl-gate__bar" style={{ width: `${width}%` }} />
                    <div className="ffl-gate__bar ffl-gate__bar--end" style={{ width: '18%' }} />
                    <div className="ffl-gate__bar" style={{ width: '10%' }} />
                </div>
            ))}
        </div>
    );
}
