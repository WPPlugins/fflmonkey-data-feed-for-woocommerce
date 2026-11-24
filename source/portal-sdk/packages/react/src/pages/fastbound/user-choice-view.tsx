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

import type { FastBoundUser } from './fastbound';
import { userLabel } from './fastbound-model';
import { t } from '../../i18n/index';

type UserChoiceViewProps = {
    id: string;
    hintId: string;
    users: FastBoundUser[];
    user: string;
    onUserChange: (value: string) => void;
};

/**
 * The account's users by name and email, and why the screen asks for one.
 *
 * @param props The select's ids, the users, the one chosen, and what choosing does.
 * @returns The select and its hint.
 */
export function UserChoiceView({ id, hintId, users, user, onUserChange }: UserChoiceViewProps) {
    return (
        <>
            <select id={id} className="select input-large" value={user} onChange={event => onUserChange(event.currentTarget.value)} aria-describedby={hintId}>
                {users.map(candidate => (
                    <option key={candidate.email} value={candidate.email}>
                        {userLabel(candidate)}
                    </option>
                ))}
            </select>
            <p id={hintId} className="description">
                {t('FastBound records our setup under this user.')}
            </p>
        </>
    );
}
