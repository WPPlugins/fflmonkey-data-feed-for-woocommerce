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

import type { FocusEvent, PointerEvent } from 'react';

import type { Tip } from './chart-model';
import { MAP_NONE } from './chart-palette';
import type { MapShapes, OrdersMapModel } from './orders-map-model';
import { Tooltip } from './tooltip';
import { t } from '../../i18n/index';

type OrdersMapViewProps = {
    shapes: MapShapes | null;
    hasFailed: boolean;
    model: OrdersMapModel;
    format: (value: number) => string;
    tip: Tip;
    onShowState: (name: string, event: PointerEvent | FocusEvent) => void;
    onHide: () => void;
};

/** Orders by state: the map, its legend and the top five, with a readout on the state under the pointer. */
export function OrdersMapView({ shapes, hasFailed, model, format, tip, onShowState, onHide }: OrdersMapViewProps) {
    return (
        <div className="hd-map">
            <div className="hd-map__shape">
                {hasFailed && <p className="hd-muted">{t('The map could not load. The list beside it has every number.')}</p>}
                {!hasFailed && !shapes && <p className="hd-muted">{t('Loading the map…')}</p>}
                {shapes && (
                    <svg viewBox="0 0 975 610" role="img" aria-label={t('Orders by state')}>
                        {Object.entries(shapes).map(([name, outline]) => {
                            const orders = model.byName.get(name)?.orders ?? 0;
                            const show = (event: PointerEvent | FocusEvent) => onShowState(name, event);

                            return (
                                <path
                                    key={name}
                                    d={outline}
                                    fill={model.colorFor(orders)}
                                    className="hd-state"
                                    tabIndex={orders ? 0 : -1}
                                    aria-label={t('{state}: {count} orders', { state: name, count: orders })}
                                    onPointerMove={show}
                                    onFocus={show}
                                    onPointerLeave={onHide}
                                    onBlur={onHide}
                                />
                            );
                        })}
                    </svg>
                )}
            </div>
            <div className="hd-map__side">
                <div className="hd-label">{t('Orders per state')}</div>
                <div className="hd-legend">
                    {model.legend.map(entry => (
                        <span key={entry.label}>
                            <i style={{ background: entry.color }} />
                            {entry.label}
                        </span>
                    ))}
                    <span>
                        <i style={{ background: MAP_NONE }} />
                        {t('None')}
                    </span>
                </div>
                <div className="hd-label">{t('Top states')}</div>
                {model.topStates.length === 0 ? (
                    <p className="hd-muted">{t('No orders this month yet.')}</p>
                ) : (
                    <ol className="hd-topstates">
                        {model.topStates.map(state => (
                            <li key={state.name}>
                                <span>{state.name}</span>
                                <b>
                                    {state.orders} {state.orders === 1 ? 'order' : 'orders'}
                                </b>
                                <em>{format(state.sales)}</em>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
            <Tooltip tip={tip} />
        </div>
    );
}
