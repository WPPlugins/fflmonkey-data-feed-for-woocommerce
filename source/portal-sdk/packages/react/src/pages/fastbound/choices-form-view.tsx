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

import type { ListingValues } from './connection-model';
import type { FastBoundUser } from './fastbound';
import { everyMinutes } from './fastbound-model';
import { ListingSectionView } from './listing-section-view';
import { ListingTablesView } from './listing-tables-view';
import type { ChoicesFormIdentifiers } from './use-choices-form';
import { UserChoiceView } from './user-choice-view';
import { t } from '../../i18n/index';

type ChoicesFormViewProps = {
    formRef: Ref<HTMLFormElement>;
    identifiers: ChoicesFormIdentifiers;
    problem: string | null;
    account: string;
    users: FastBoundUser[];
    offeredAcquireTypes: string[];
    offeredLocations: string[];
    syncEveryMinutes: number;
    isSaving: boolean;
    user: string;
    listing: ListingValues;
    onUserChange: (value: string) => void;
    onAcquireTypeToggle: (value: string, isOn: boolean) => void;
    onLocationToggle: (value: string, isOn: boolean) => void;
    onIncludeUsedChange: (value: boolean) => void;
    onSubmit: (event: FormEvent) => void;
    onBack: () => void;
};

/**
 * Step 2's form: the account found and the FastBound user, then what is listed as switches, then Connect and Back.
 * Connect is keyed apart from step 1's Continue, so a second click on that one cannot land on it.
 *
 * @param props The fields, what is offered, the ids, what is wrong, whether the save is out, and the handlers.
 * @returns The form.
 */
export function ChoicesFormView({
    formRef,
    identifiers,
    problem,
    account,
    users,
    offeredAcquireTypes,
    offeredLocations,
    syncEveryMinutes,
    isSaving,
    user,
    listing,
    onUserChange,
    onAcquireTypeToggle,
    onLocationToggle,
    onIncludeUsedChange,
    onSubmit,
    onBack,
}: ChoicesFormViewProps) {
    return (
        <form ref={formRef} className="fb-form" onSubmit={onSubmit} noValidate>
            {problem && (
                <div className="notice notice-error" role="alert">
                    <p>{problem}</p>
                </div>
            )}

            <table className="form-table">
                <tbody>
                    <tr>
                        <th scope="row">{t('FastBound account')}</th>
                        <td>{account}</td>
                    </tr>
                    <tr>
                        <th scope="row">{users.length > 0 ? <label htmlFor={identifiers.user}>{t('FastBound user')}</label> : t('FastBound user')}</th>
                        <td>
                            {users.length > 0 ? (
                                <UserChoiceView id={identifiers.user} hintId={identifiers.userHint} users={users} user={user} onUserChange={onUserChange} />
                            ) : (
                                <p className="description">
                                    {t('This FastBound account has no active users, so live updates stay off. FFL Monkey still reads it {when}.', { when: everyMinutes(syncEveryMinutes) })}
                                </p>
                            )}
                        </td>
                    </tr>
                </tbody>
            </table>

            <ListingSectionView titleId={identifiers.listTitle}>
                <ListingTablesView
                    offeredAcquireTypes={offeredAcquireTypes}
                    offeredLocations={offeredLocations}
                    values={listing}
                    usedSwitchId={identifiers.usedSwitch}
                    usedHintId={identifiers.usedHint}
                    onAcquireTypeToggle={onAcquireTypeToggle}
                    onLocationToggle={onLocationToggle}
                    onIncludeUsedChange={onIncludeUsedChange}
                />
                <div className="form-actions fb-actions">
                    <button key="connect" type="submit" className="button button-primary" disabled={isSaving}>
                        {isSaving ? t('Connecting…') : t('Connect')}
                    </button>
                    <button type="button" className="button-secondary" onClick={onBack} disabled={isSaving}>
                        {t('Back')}
                    </button>
                </div>
            </ListingSectionView>
        </form>
    );
}
