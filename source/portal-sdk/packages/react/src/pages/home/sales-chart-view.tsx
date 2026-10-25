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

import type { FocusEvent, KeyboardEvent, PointerEvent, Ref } from 'react';

import { compactMoney, type Tip } from './chart-model';
import { DATA } from './chart-palette';
import type { SalesChartGeometry } from './sales-chart-model';
import { Tooltip } from './tooltip';
import { t } from '../../i18n/index';

type SalesChartViewProps = {
    values: number[];
    slots: number;
    xLabel: (index: number) => string;
    boxRef: Ref<HTMLDivElement>;
    geometry: SalesChartGeometry;
    tip: Tip;
    current: number | null;
    onPointerMove: (event: PointerEvent<SVGRectElement>) => void;
    onFocus: (event: FocusEvent<SVGRectElement>) => void;
    onKeyDown: (event: KeyboardEvent<SVGRectElement>) => void;
    onLeave: () => void;
};

/** Sales per day as one line over the whole month, with a readout on the day under the pointer. */
export function SalesChartView({
    values,
    slots,
    xLabel,
    boxRef,
    geometry,
    tip,
    current,
    onPointerMove,
    onFocus,
    onKeyDown,
    onLeave,
}: SalesChartViewProps) {
    const { width, height, margin, plotHeight, count, max, xAt, yAt } = geometry;

    return (
        <div ref={boxRef} className="hd-chart">
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t('Sales per day')}>
                {[0, 1, 2, 3, 4].map(division => {
                    const value = (max * division) / 4;
                    const y = Math.round(yAt(value)) + 0.5;

                    return (
                        <g key={division}>
                            <line x1={margin.left} x2={width - margin.right} y1={y} y2={y} className={division === 0 ? 'hd-axis' : 'hd-grid'} />
                            <text x={margin.left - 8} y={y + 4} textAnchor="end" className="hd-tick">
                                {compactMoney(value)}
                            </text>
                        </g>
                    );
                })}
                {geometry.labelledSlots.map(slot => (
                    <text
                        key={slot}
                        x={xAt(slot)}
                        y={height - 5}
                        textAnchor={slot === 0 ? 'start' : slot === slots - 1 ? 'end' : 'middle'}
                        className="hd-tick"
                    >
                        {xLabel(slot)}
                    </text>
                ))}
                {count > 0 && (
                    <>
                        <path d={geometry.areaPath} fill={DATA} fillOpacity={0.1} />
                        <path d={geometry.linePath} fill="none" stroke={DATA} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                        <circle cx={xAt(count - 1)} cy={yAt(values[count - 1])} r={4} fill={DATA} stroke="#fff" strokeWidth={2} />
                    </>
                )}
                {current !== null && current < count && (
                    <>
                        <line x1={xAt(current)} x2={xAt(current)} y1={margin.top} y2={margin.top + plotHeight} stroke="#898781" strokeWidth={1} />
                        <circle cx={xAt(current)} cy={yAt(values[current])} r={4} fill={DATA} stroke="#fff" strokeWidth={2} />
                    </>
                )}
                {count > 0 && (
                    <rect
                        x={margin.left}
                        y={margin.top}
                        width={geometry.hitWidth}
                        height={plotHeight}
                        fill="transparent"
                        className="hd-hit"
                        tabIndex={0}
                        aria-label={t('Sales per day; use the arrow keys to read each day')}
                        onPointerMove={onPointerMove}
                        onFocus={onFocus}
                        onKeyDown={onKeyDown}
                        onPointerLeave={onLeave}
                        onBlur={onLeave}
                    />
                )}
            </svg>
            <Tooltip tip={tip} />
        </div>
    );
}
