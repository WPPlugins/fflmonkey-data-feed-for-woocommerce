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

import type { ReactNode } from 'react';

import type { Department } from '../api';
import { DepartmentIcon } from '../../../shared/department-icon';
import { Icon } from '../../category-mappings/icons';
import { departmentWords, sellState } from './departments-model';
import { DepartmentSheetView } from './department-sheet-view';
import { DepartmentsSkeletonView } from './departments-skeleton-view';
import type { DepartmentSwitches } from './use-departments';
import { t } from '../../../i18n/index';

type DepartmentsViewProps = {
    switches: DepartmentSwitches;
    /** False where the screen draws "Turn all on" and "Turn all off" itself, as buttons. */
    hasBulkLinks?: boolean;
    /** A tile drawn before the departments: the Exclusions page's "Out of stock everywhere". */
    leadingTile?: ReactNode;
};

/**
 * The department tiles: a switch each, "Turn all on" and "Turn all off", and the side sheet a tile's arrow opens.
 *
 * @param props The switches, whether to draw the two links above the tiles, and a tile to draw before the departments.
 * @returns The tiles, or what stands in for them while loading, on an error, or with nothing to choose.
 */
export function DepartmentsView({ switches, hasBulkLinks = true, leadingTile }: DepartmentsViewProps) {
    if (switches.isLoading) return <DepartmentsSkeletonView />;

    if (switches.isError) {
        return (
            <div className="notice notice-error inline">
                <p>{t('Could not load your departments.')}</p>
            </div>
        );
    }

    if (switches.departments.length === 0) return <p className="ex-dim">{t('Nothing to choose yet: turn on a distributor first.')}</p>;

    return (
        <div className="dp">
            {hasBulkLinks && (
                <div className="dp-tools">
                    <button type="button" className="dp-link" onClick={() => switches.setAll(true)}>
                        {t('Turn all on')}
                    </button>
                    <button type="button" className="dp-link" onClick={() => switches.setAll(false)}>
                        {t('Turn all off')}
                    </button>
                </div>
            )}
            <div className="dp-tiles">
                {leadingTile}
                {switches.departments.map(department => (
                    <DepartmentTile key={department.id} department={department} switches={switches} />
                ))}
            </div>
            <DepartmentSheetView sheet={switches.sheet} />
        </div>
    );
}

/**
 * One department: its name and products, its switch, and the arrow that opens its side sheet.
 *
 * @param props The department and the switches.
 * @returns The tile.
 */
function DepartmentTile({ department, switches }: { department: Department; switches: DepartmentSwitches }) {
    const state = sellState(department, switches.off);
    const hasKinds = department.kinds.length > 0;

    return (
        <div className={'dp-tile' + (state === 'off' ? ' is-off' : '')}>
            <div
                className={'dp-tile__row' + (hasKinds ? ' is-openable' : '')}
                onClick={hasKinds ? event => switches.openFromRow(department, event.target) : undefined}
            >
                <DepartmentIcon slug={department.slug} className="dp-ico" />
                <span className="dp-tile__name">
                    <b>{department.name}</b>
                    <small>{departmentWords(department, switches.off)}</small>
                </span>
                <button
                    type="button"
                    role="switch"
                    className="dp-switch"
                    aria-checked={state === 'mixed' ? 'mixed' : state === 'on'}
                    aria-label={t('Sell {name}', { name: department.name })}
                    onClick={() => switches.setDepartment(department, state !== 'on')}
                />
                {hasKinds && (
                    <button
                        type="button"
                        className="dp-caret"
                        aria-haspopup="dialog"
                        aria-label={t('Show the kinds of {name}', { name: department.name })}
                        onClick={event => switches.sheet.open(department, event.currentTarget)}
                    >
                        <Icon name="caret" />
                    </button>
                )}
            </div>
        </div>
    );
}
