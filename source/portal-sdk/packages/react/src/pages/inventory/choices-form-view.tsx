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

import type { FormEvent, Ref } from 'react';

import type { FastBoundUser } from './fastbound';
import { everyMinutes, locationLabel, userLabel } from './fastbound-model';
import type { ChoicesFormIdentifiers } from './use-choices-form';
import { t } from '../../i18n/index';

type ChoicesFormViewProps = {
    id: string;
    formRef: Ref<HTMLFormElement>;
    identifiers: ChoicesFormIdentifiers;
    problem: string | null;
    account: string;
    users: FastBoundUser[];
    offeredAcquireTypes: string[];
    offeredLocations: string[];
    syncEveryMinutes: number;
    user: string;
    acquireTypes: string[];
    locations: string[];
    includeUsed: boolean;
    onUserChange: (value: string) => void;
    onAcquireTypeToggle: (value: string, isTicked: boolean) => void;
    onLocationToggle: (value: string, isTicked: boolean) => void;
    onIncludeUsedChange: (value: boolean) => void;
    onSubmit: (event: FormEvent) => void;
};

/**
 * Step 2's markup: the account found, the FastBound user, the acquire types and locations (each row only when the account has any), and used firearms.
 *
 * @param props The fields, what is offered, the ids, what is wrong, and the handlers.
 * @returns The form, whose buttons sit in the dialog's footer.
 */
export function ChoicesFormView({
    id,
    formRef,
    identifiers,
    problem,
    account,
    users,
    offeredAcquireTypes,
    offeredLocations,
    syncEveryMinutes,
    user,
    acquireTypes,
    locations,
    includeUsed,
    onUserChange,
    onAcquireTypeToggle,
    onLocationToggle,
    onIncludeUsedChange,
    onSubmit,
}: ChoicesFormViewProps) {
    return (
        <form ref={formRef} id={id} className="form-table" onSubmit={onSubmit} noValidate>
            {problem && (
                <div className="notice notice-error" role="alert">
                    <p>{problem}</p>
                </div>
            )}

            <div className="form-row">
                <span className="form-label" style={{ flexBasis: 130 }}>
                    {t('FastBound account')}
                </span>
                <div className="form-field" style={{ paddingTop: 8 }}>
                    {account}
                </div>
            </div>

            <div className="form-row">
                {users.length > 0 ? (
                    <label className="form-label" htmlFor={identifiers.user} style={{ flexBasis: 130 }}>
                        {t('FastBound user')}
                    </label>
                ) : (
                    <span className="form-label" style={{ flexBasis: 130 }}>
                        {t('FastBound user')}
                    </span>
                )}
                <div className="form-field">
                    {users.length > 0 ? (
                        <>
                            <select
                                id={identifiers.user}
                                className="select"
                                style={{ width: '100%' }}
                                value={user}
                                onChange={event => onUserChange(event.currentTarget.value)}
                                aria-describedby={identifiers.userHint}
                            >
                                {users.map(candidate => (
                                    <option key={candidate.email} value={candidate.email}>
                                        {userLabel(candidate)}
                                    </option>
                                ))}
                            </select>
                            <p id={identifiers.userHint} className="description">
                                {t('FastBound records our setup under this user.')}
                            </p>
                        </>
                    ) : (
                        <p className="description" style={{ margin: 0, paddingTop: 8 }}>
                            {t('This FastBound account has no active users, so live updates stay off. FFL Monkey still reads it {when}.', { when: everyMinutes(syncEveryMinutes) })}
                        </p>
                    )}
                </div>
            </div>

            {offeredAcquireTypes.length > 0 && (
                <div
                    className="form-row"
                    role="group"
                    aria-labelledby={identifiers.acquireTypesLabel}
                    aria-describedby={identifiers.acquireTypesHint}
                >
                    <span id={identifiers.acquireTypesLabel} className="form-label" style={{ flexBasis: 130 }}>
                        {t('Acquire types')}
                    </span>
                    <div className="form-field" style={{ paddingTop: 8 }}>
                        <Checkboxes
                            values={offeredAcquireTypes}
                            ticked={acquireTypes}
                            label={value => value}
                            onToggle={onAcquireTypeToggle}
                        />
                        <p id={identifiers.acquireTypesHint} className="description">
                            {t('Only firearms acquired these ways are listed. Untick repairs, pawns and anything else that is not for sale.')}
                        </p>
                    </div>
                </div>
            )}

            {offeredLocations.length > 0 && (
                <div
                    className="form-row"
                    role="group"
                    aria-labelledby={identifiers.locationsLabel}
                    aria-describedby={identifiers.locationsHint}
                >
                    <span id={identifiers.locationsLabel} className="form-label" style={{ flexBasis: 130 }}>
                        {t('Locations')}
                    </span>
                    <div className="form-field" style={{ paddingTop: 8 }}>
                        <Checkboxes
                            values={offeredLocations}
                            ticked={locations}
                            label={locationLabel}
                            onToggle={onLocationToggle}
                        />
                        <p id={identifiers.locationsHint} className="description">
                            {t('Only firearms kept in these locations are listed.')}
                        </p>
                    </div>
                </div>
            )}

            <div className="form-row" style={{ marginBottom: 0 }}>
                <span className="form-label" aria-hidden="true" style={{ flexBasis: 130 }} />
                <div className="form-field">
                    <label>
                        <input
                            type="checkbox"
                            checked={includeUsed}
                            onChange={event => onIncludeUsedChange(event.currentTarget.checked)}
                            aria-describedby={identifiers.usedHint}
                        />
                        {t('Include used firearms')}
                    </label>
                    <p id={identifiers.usedHint} className="description">
                        {t('Used firearms share a UPC with new ones, so they would be listed as new.')}
                    </p>
                </div>
            </div>
        </form>
    );
}

type CheckboxesProps = {
    values: string[];
    ticked: string[];
    label: (value: string) => string;
    onToggle: (value: string, isTicked: boolean) => void;
};

/**
 * One native checkbox per value, one to a line, in the order offered.
 *
 * @param props The values, the ticked ones, how each reads, and what ticking one does.
 * @returns The checkboxes.
 */
function Checkboxes({ values, ticked, label, onToggle }: CheckboxesProps) {
    return (
        <>
            {values.map(value => (
                <div key={value} style={{ marginBottom: 4 }}>
                    <label>
                        <input
                            type="checkbox"
                            checked={ticked.includes(value)}
                            onChange={event => onToggle(value, event.currentTarget.checked)}
                        />
                        {label(value)}
                    </label>
                </div>
            ))}
        </>
    );
}
