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

import { t } from '../../i18n/index';
import type { ReadyRow } from '../../shared/ready-list-view';
import { ReadyListView } from '../../shared/ready-list-view';

type HomeReadyListProps = {
    rows: readonly ReadyRow[];
    /** The sentence at the list's foot. */
    note: string;
    onHide: () => void;
};

/**
 * The list on Home: what the store has and what is left before it can sell, with the way to hide it.
 *
 * @param props The rows, the foot's sentence and what hiding does.
 * @returns The list.
 */
export function HomeReadyList({ rows, note, onHide }: HomeReadyListProps) {
    return (
        <ReadyListView title={t('Getting your website ready to sell')} rows={rows}>
            <span>{note}</span>
            <button type="button" onClick={onHide}>{t('Hide this list')}</button>
        </ReadyListView>
    );
}
