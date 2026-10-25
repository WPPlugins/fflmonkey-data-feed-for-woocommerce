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

import { t } from '../../i18n/index';

import type { TipRow } from './chart-model';
import { DATA, MAP_NONE, MAP_STEPS } from './chart-palette';

/** One state's orders and sales this month. */
export type StateOrders = { name: string; orders: number; sales: number };

/** The state outlines, SVG path data by state name. */
export type MapShapes = Record<string, string>;

/** What the map's markup colours and lists by. */
export type OrdersMapModel = {
    byName: Map<string, StateOrders>;
    /** The fill for a number of orders. */
    colorFor(orders: number): string;
    legend: { label: string; color: string }[];
    /** The five states with the most orders, then the most sales. */
    topStates: StateOrders[];
};

/**
 * Four classes from the data itself, so a store with 3 orders and one with 3,000 both read.
 *
 * @param counts Every state's order count.
 * @returns The lower bound of each class, ascending.
 */
export function classBreaks(counts: number[]): number[] {
    const nonZero = counts.filter(count => count > 0).sort((left, right) => left - right);
    if (nonZero.length === 0) return [1, 2, 3, 4];

    const quantile = (fraction: number) => nonZero[Math.min(nonZero.length - 1, Math.floor(fraction * nonZero.length))];
    const breaks = [1];
    for (const fraction of [0.5, 0.75, 0.9]) {
        const value = Math.max(breaks[breaks.length - 1] + 1, quantile(fraction));
        breaks.push(value);
    }

    return breaks;
}

/**
 * The map's colouring, legend and top list for a month.
 *
 * @param states Every state with orders this month.
 * @returns The model.
 */
export function ordersMapModel(states: StateOrders[]): OrdersMapModel {
    const cuts = classBreaks(states.map(state => state.orders));
    const colorFor = (orders: number) => {
        if (orders <= 0) return MAP_NONE;

        let step = 0;
        for (let index = 0; index < cuts.length; index++) if (orders >= cuts[index]) step = index;

        return MAP_STEPS[step];
    };

    return {
        byName: new Map(states.map(state => [state.name, state])),
        colorFor,
        legend: cuts.map((cut, index) => {
            const next = cuts[index + 1];
            const label = next === undefined ? `${cut}+` : next - 1 === cut ? String(cut) : t('{low} to {high}', { low: String(cut), high: String(next - 1) });

            return { label, color: MAP_STEPS[index] };
        }),
        topStates: [...states].sort((left, right) => right.orders - left.orders || right.sales - left.sales).slice(0, 5),
    };
}

/**
 * The readout's lines for a state: its orders and sales, or that it had none.
 *
 * @param orders The state's orders this month.
 * @param sales The state's sales this month.
 * @param color The state's fill.
 * @param format How an amount is written.
 * @returns The tooltip rows.
 */
export function stateTipRows(orders: number, sales: number, color: string, format: (value: number) => string): TipRow[] {
    return orders
        ? [
              { color, name: orders === 1 ? 'order' : 'orders', value: orders.toLocaleString() },
              { color: DATA, name: 'sales', value: format(sales) },
          ]
        : [{ color: MAP_NONE, name: 'orders this month', value: '0' }];
}
