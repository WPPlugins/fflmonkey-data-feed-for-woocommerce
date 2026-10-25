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

import type { StateOrders } from './orders-map-model';
import { OrdersMapView } from './orders-map-view';
import { useOrdersMap } from './use-orders-map';

/** Orders by state: its state joined to its markup. */
export function OrdersMap({ states, format }: { states: StateOrders[]; format: (value: number) => string }) {
    const map = useOrdersMap(states, format);

    return (
        <OrdersMapView
            shapes={map.shapes}
            hasFailed={map.hasFailed}
            model={map.model}
            format={format}
            tip={map.tip}
            onShowState={map.showState}
            onHide={map.hideTip}
        />
    );
}
