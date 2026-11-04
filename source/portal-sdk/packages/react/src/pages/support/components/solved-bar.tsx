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

import { ScreenLink } from './screen-link';
import { t } from '../../../i18n/index';

type SolvedBarProps = { base: string; isReopening: boolean; onReopen: () => void };

/**
 * What a solved ticket has in place of the reply box: the words, Reopen, and the way to a new ticket.
 *
 * @param props.base The Support screen's own path.
 * @param props.isReopening Whether Reopen is on its way.
 * @param props.onReopen Reopens the ticket.
 * @returns The bar.
 */
export function SolvedBar({ base, isReopening, onReopen }: SolvedBarProps) {
    return (
        <div className="ffl-solved">
            <p className="ffl-solved__words">{t('This ticket is solved.')}</p>
            <button type="button" className="button button-primary" disabled={isReopening} onClick={onReopen}>
                {t('Reopen')}
            </button>
            <ScreenLink to={`${base}/new`} className="button">
                {t('New ticket')}
            </ScreenLink>
        </div>
    );
}
