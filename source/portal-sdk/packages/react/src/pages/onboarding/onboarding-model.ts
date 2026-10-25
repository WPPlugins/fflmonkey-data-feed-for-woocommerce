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

import type { SetupStep } from '../home/api';
import { msg, t } from '../../i18n/index';

/** The screens of the flow, in order; the welcome is not a numbered stop. */
export type StepId = 'welcome' | 'distributors' | 'markup' | 'exclusions' | 'categories' | 'done';

/** The named stops on the rail. */
export type StopId = Exclude<StepId, 'welcome'>;

/** Which stop this is, and how many there are: 1 of 5. */
export type StepNumber = { number: number; of: number };

/** One stop on the rail, as drawn. */
export type RailStop = { id: StopId; number: number; label: string; state: 'done' | 'now' | 'todo' };

const STOP_LABEL: Record<StopId, string> = {
    distributors: msg('Distributors'),
    markup: msg('Markup'),
    exclusions: msg('Exclusions'),
    categories: msg('Categories'),
    done: msg('Import'),
};

/** The stops of the flow, in order. */
export const STOPS: StopId[] = ['distributors', 'markup', 'exclusions', 'categories', 'done'];

/**
 * The step after a stop.
 *
 * @param stops The flow's stops.
 * @param id The stop being left.
 * @returns The next stop, or the last screen.
 */
export function stepAfter(stops: StopId[], id: StopId): StepId {
    return stops[stops.indexOf(id) + 1] ?? 'done';
}

/**
 * The step before a stop.
 *
 * @param stops The flow's stops.
 * @param id The stop being left.
 * @returns The stop before it, or the welcome.
 */
export function stepBefore(stops: StopId[], id: StopId): StepId {
    const index = stops.indexOf(id);

    return index <= 0 ? 'welcome' : stops[index - 1];
}

/**
 * A stop's number and the count of stops.
 *
 * @param stops The flow's stops.
 * @param id The stop.
 * @returns "Step 2 of 4", as numbers.
 */
export function stepNumber(stops: StopId[], id: StopId): StepNumber {
    return { number: stops.indexOf(id) + 1, of: stops.length };
}

/**
 * The rail's stops with their state: passed, current, or still to come.
 *
 * @param stops The flow's stops.
 * @param step Where the merchant is.
 * @returns The stops as drawn.
 */
export function railStops(stops: StopId[], step: StepId): RailStop[] {
    const current = step === 'welcome' ? 0 : stops.indexOf(step) + 1;

    return stops.map((id, index) => {
        const number = index + 1;

        return {
            id,
            number,
            label: t(STOP_LABEL[id]),
            state: current > number ? 'done' : current === number ? 'now' : 'todo',
        };
    });
}

/**
 * Home's setup steps still open once the flow is done, apart from the two the flow itself covers.
 *
 * @param setup Home's setup checklist.
 * @returns The steps the merchant can come back to.
 */
export function stepsLeftForLater(setup: SetupStep[]): SetupStep[] {
    return setup.filter(step => !step.done && step.key !== 'distributors');
}
