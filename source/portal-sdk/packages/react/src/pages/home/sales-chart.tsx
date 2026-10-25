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

import { SalesChartView } from './sales-chart-view';
import { useSalesChart } from './use-sales-chart';

type SalesChartProps = {
    values: number[];
    slots: number;
    xLabel: (index: number) => string;
    tipTitle: (index: number) => string;
    format: (value: number) => string;
};

/** Sales per day: its state joined to its markup. */
export function SalesChart({ values, slots, xLabel, tipTitle, format }: SalesChartProps) {
    const chart = useSalesChart({ values, slots, tipTitle, format });

    return (
        <SalesChartView
            values={values}
            slots={slots}
            xLabel={xLabel}
            boxRef={chart.boxRef}
            geometry={chart.geometry}
            tip={chart.tip}
            current={chart.current}
            onPointerMove={chart.readPointer}
            onFocus={chart.readFocused}
            onKeyDown={chart.readKey}
            onLeave={chart.clear}
        />
    );
}
