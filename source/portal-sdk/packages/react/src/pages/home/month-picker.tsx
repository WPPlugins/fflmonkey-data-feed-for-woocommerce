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

import { monthLabel, shiftMonth } from './sales';
import { t } from '../../i18n/index';

type MonthPickerProps = {
    month: string;
    /** The latest month there is, the current one. */
    latest: string;
    /** The earliest month the picker steps back to. */
    earliest: string;
    onChange: (month: string) => void;
};

/** A calendar month, stepped with two arrows between the earliest and the latest; an arrow at either end says why it is off. */
export function MonthPicker({ month, latest, earliest, onChange }: MonthPickerProps) {
    const isEarliest = month <= earliest;
    const isLatest = month >= latest;

    return (
        <div className="hd-month" role="group" aria-label={t('Month')}>
            <button
                type="button"
                className="hd-month__arrow"
                aria-label={t('Previous month')}
                data-tip={isEarliest ? t('No earlier months to show.') : undefined}
                disabled={isEarliest}
                onClick={() => onChange(shiftMonth(month, -1))}
            >
                ‹
            </button>
            <span className="hd-month__label" aria-live="polite">
                {monthLabel(month)}
            </span>
            <button
                type="button"
                className="hd-month__arrow"
                aria-label={t('Next month')}
                data-tip={isLatest ? t('This is the current month.') : undefined}
                data-tip-align="end"
                disabled={isLatest}
                onClick={() => onChange(shiftMonth(month, 1))}
            >
                ›
            </button>
        </div>
    );
}
