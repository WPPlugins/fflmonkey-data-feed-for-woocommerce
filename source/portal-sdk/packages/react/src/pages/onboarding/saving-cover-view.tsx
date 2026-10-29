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

import type { CSSProperties } from 'react';

import { MASCOT_URL } from '../../shared/mascot';
import type { SavingShelf } from './saving-shelf-model';
import { t, tn } from '../../i18n/index';

/**
 * Over the setup while the categories save: the mascot beside a shelf the store's departments drop onto, one by one, and the
 * line that the last step opens by itself.
 *
 * @param props The departments placed.
 * @returns The cover.
 */
export function SavingCoverView({ shelf }: { shelf: SavingShelf }) {
    return (
        <div className="ob-cover" role="status" aria-live="polite">
            <div className="ob-mk">
                <div className="ob-mk__yard" aria-hidden="true">
                    <img className="ob-mk__mascot" src={MASCOT_URL} alt="" />
                    <span className="ob-mk__shelf" />
                    <div className="ob-mk__boxes">
                        {shelf.names.map((name, index) => (
                            <span key={name} style={{ '--ob-mk-i': index } as CSSProperties}>
                                {name}
                            </span>
                        ))}
                    </div>
                </div>
                <b className="ob-mk__title">
                    {shelf.count > 0
                        ? tn('Putting your {count} category in place', 'Putting your {count} categories in place', shelf.count, { count: shelf.count })
                        : t('Putting your categories in place')}
                </b>
                <span className="ob-mk__sub">{t('The last step opens by itself in a moment.')}</span>
                <span className="ob-mk__progress" aria-hidden="true">
                    <i />
                </span>
            </div>
        </div>
    );
}
