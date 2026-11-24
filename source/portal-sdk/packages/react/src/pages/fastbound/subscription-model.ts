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

import { intervalLabel } from '../settings/account-header-model';
import { dollars, yearlySaving } from '../settings/fastbound-billing-model';
import type { FastBoundInterval, FastBoundSubscription } from '../settings/fastbound-billing-api';
import { everyMinutes } from './fastbound-model';
import { t } from '../../i18n/index';

/** The intervals offered, in the order the choice lists them. */
const INTERVALS: readonly FastBoundInterval[] = ['month', 'year'];

/** One segment of the plan switch: the interval, its name, and what it saves. */
export type PlanSwitchChoice = { interval: FastBoundInterval; label: string; saving: string | null };

/**
 * Monthly and Yearly, the yearly one with what it saves over twelve months.
 *
 * @param prices The prices by interval.
 * @returns The plan switch's two segments.
 */
export function planSwitchChoices(prices: FastBoundSubscription['prices']): PlanSwitchChoice[] {
    return INTERVALS.map(interval => {
        const saving = interval === 'year' ? yearlySaving(prices) : null;

        return {
            interval,
            label: intervalLabel(interval) ?? interval,
            saving: saving === null ? null : t('Save {amount}', { amount: saving }),
        };
    });
}

/**
 * The plan card's price for the interval chosen.
 *
 * @param prices The prices by interval.
 * @param interval The interval chosen.
 * @returns "$10.00" and "/ month", or "$100.00" and "/ year".
 */
export function offerPrice(prices: FastBoundSubscription['prices'], interval: FastBoundInterval): { amount: string; unit: string } {
    return { amount: dollars(prices[interval]), unit: interval === 'year' ? t('/ year') : t('/ month') };
}

/**
 * What the plan card says is included.
 *
 * @param syncEveryMinutes How often the backend reads FastBound.
 * @returns The four lines.
 */
export function offerLines(syncEveryMinutes: number): string[] {
    return [
        t('Read from FastBound {when}', { when: everyMinutes(syncEveryMinutes) }),
        t('Available firearms only'),
        t('Counted by UPC'),
        t('Shown as In store on your website'),
    ];
}

/**
 * What FastBound does, for a website that has never had it.
 *
 * @param syncEveryMinutes How often the backend reads FastBound.
 * @returns The paragraph.
 */
export function introLine(syncEveryMinutes: number): string {
    return t('Keep the stock of your firearms on this website in step with your FastBound bound book. FFL Monkey reads the firearms available in FastBound {when} and sets their stock here.', { when: everyMinutes(syncEveryMinutes) });
}

/**
 * The subscription ended.
 *
 * @returns The sentence.
 */
export function endedLine(): string {
    return t('Your FastBound subscription ended.');
}
