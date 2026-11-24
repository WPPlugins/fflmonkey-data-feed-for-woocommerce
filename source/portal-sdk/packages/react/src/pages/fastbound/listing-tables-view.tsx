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

import type { ListingValues } from './connection-model';
import { locationLabel } from './fastbound-model';
import { t } from '../../i18n/index';

type ListingTablesViewProps = {
    offeredAcquireTypes: string[];
    offeredLocations: string[];
    values: ListingValues;
    usedSwitchId: string;
    usedHintId: string;
    onAcquireTypeToggle: (value: string, isOn: boolean) => void;
    onLocationToggle: (value: string, isOn: boolean) => void;
    onIncludeUsedChange: (isOn: boolean) => void;
};

/**
 * The acquire types and the locations side by side, each with its switch (each table only when the account has any),
 * then the switch for used firearms.
 *
 * @param props What the account offers, what the switches say, the used switch's ids, and what each switch does.
 * @returns The tables and the used switch.
 */
export function ListingTablesView({
    offeredAcquireTypes,
    offeredLocations,
    values,
    usedSwitchId,
    usedHintId,
    onAcquireTypeToggle,
    onLocationToggle,
    onIncludeUsedChange,
}: ListingTablesViewProps) {
    const hasLists = offeredAcquireTypes.length > 0 || offeredLocations.length > 0;

    return (
        <>
            {hasLists && (
                <div className="fb-lists">
                    {offeredAcquireTypes.length > 0 && (
                        <SwitchTableView
                            heading={t('Acquire type')}
                            values={offeredAcquireTypes}
                            listed={values.acquireTypes}
                            label={value => value}
                            onToggle={onAcquireTypeToggle}
                        />
                    )}
                    {offeredLocations.length > 0 && (
                        <SwitchTableView
                            heading={t('Location')}
                            values={offeredLocations}
                            listed={values.locations}
                            label={locationLabel}
                            onToggle={onLocationToggle}
                        />
                    )}
                </div>
            )}
            <div className="pr-store-switch fb-used">
                <button
                    id={usedSwitchId}
                    type="button"
                    role="switch"
                    className="pr-switch"
                    aria-checked={values.includeUsed}
                    aria-describedby={usedHintId}
                    onClick={() => onIncludeUsedChange(!values.includeUsed)}
                />
                <span className="pr-store-switch-text">
                    <label htmlFor={usedSwitchId}>{t('Include used firearms')}</label>
                    <span id={usedHintId}>{t('Used firearms share a UPC with new ones, so they would be listed as new.')}</span>
                </span>
            </div>
        </>
    );
}

type SwitchTableViewProps = {
    heading: string;
    values: string[];
    listed: string[];
    label: (value: string) => string;
    onToggle: (value: string, isOn: boolean) => void;
};

/**
 * One list as a table: a row per value, in the order FastBound lists them, with its switch.
 *
 * @param props The column's heading, the values, the ones listed, how each reads, and what a switch does.
 * @returns The table.
 */
function SwitchTableView({ heading, values, listed, label, onToggle }: SwitchTableViewProps) {
    return (
        <table className="table">
            <thead>
                <tr>
                    <th>{heading}</th>
                    <th>{t('Listed')}</th>
                </tr>
            </thead>
            <tbody>
                {values.map(value => {
                    const isListed = listed.includes(value);

                    return (
                        <tr key={value}>
                            <td>{label(value)}</td>
                            <td>
                                <button
                                    type="button"
                                    role="switch"
                                    className="pr-switch"
                                    aria-checked={isListed}
                                    aria-label={t('{name} listed', { name: label(value) })}
                                    onClick={() => onToggle(value, !isListed)}
                                />
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
