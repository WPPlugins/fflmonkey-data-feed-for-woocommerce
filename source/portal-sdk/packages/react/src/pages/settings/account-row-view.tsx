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

type AccountRowViewProps = {
    title: string;
    text: ReactNode;
    /** The row's button. */
    action: ReactNode;
};

/**
 * One row of the box at the foot of the page: what it does, in a title and a sentence, and its button.
 *
 * @param props The title, the sentence and the button.
 * @returns The row.
 */
export function AccountRowView({ title, text, action }: AccountRowViewProps) {
    return (
        <div className="account-row">
            <div>
                <p className="account-row__title">{title}</p>
                <p className="account-row__text">{text}</p>
            </div>
            {action}
        </div>
    );
}
