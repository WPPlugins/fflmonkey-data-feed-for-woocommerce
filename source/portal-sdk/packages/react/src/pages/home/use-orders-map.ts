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

import { useEffect, useState, type FocusEvent, type PointerEvent } from 'react';

import { pointFrom, type Tip } from './chart-model';
import { ordersMapModel, stateTipRows, type MapShapes, type StateOrders } from './orders-map-model';

let shapesPromise: Promise<MapShapes> | null = null;

/** The state outlines (us-atlas's Albers USA, 975 x 610), a separate chunk loaded the first time the map opens. */
function loadShapes(): Promise<MapShapes> {
    shapesPromise ??= import('./us-states.json').then(module => (module.default ?? module) as MapShapes);

    return shapesPromise;
}

/**
 * The map's state: the outlines once loaded, the model for the month, and the readout over the state under the pointer.
 *
 * @param states Every state with orders this month.
 * @param format How an amount is written.
 * @returns The outlines, whether loading them failed, the model, the readout, and its handlers.
 */
export function useOrdersMap(states: StateOrders[], format: (value: number) => string) {
    const [shapes, setShapes] = useState<MapShapes | null>(null);
    const [hasFailed, setHasFailed] = useState(false);
    const [tip, setTip] = useState<Tip>(null);

    useEffect(() => {
        let isLive = true;
        loadShapes()
            .then(loaded => isLive && setShapes(loaded))
            .catch(() => isLive && setHasFailed(true));

        return () => {
            isLive = false;
        };
    }, []);

    const model = ordersMapModel(states);

    const showState = (name: string, event: PointerEvent | FocusEvent) => {
        const state = model.byName.get(name);
        const orders = state?.orders ?? 0;

        setTip({
            ...pointFrom(event),
            title: name,
            rows: stateTipRows(orders, state?.sales ?? 0, model.colorFor(orders), format),
        });
    };

    return { shapes, hasFailed, model, tip, showState, hideTip: () => setTip(null) };
}
