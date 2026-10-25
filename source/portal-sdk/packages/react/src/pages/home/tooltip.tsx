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

import type { Tip } from './chart-model';
import { useTooltipPosition } from './use-tooltip-position';

export type { Tip, TipRow } from './chart-model';

/** The charts' readout: values lead, labels follow. */
export function Tooltip({ tip }: { tip: Tip }) {
    const { ref, position } = useTooltipPosition(tip);

    if (!tip) return null;

    return (
        <div ref={ref} className="hd-tip" role="status" style={position}>
            <div className="hd-tip__t">{tip.title}</div>
            {tip.rows.map(row => (
                <div key={row.name} className="hd-tip__r">
                    <i style={{ background: row.color }} />
                    <b>{row.value}</b>
                    <span>{row.name}</span>
                </div>
            ))}
            {tip.foot && <div className="hd-tip__f">{tip.foot}</div>}
        </div>
    );
}
