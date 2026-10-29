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


import { msg, t } from '../../i18n/index';

import type { Outcome } from './change-connection-options';

/** One screen of the Change connection window: the choice, then each step of the outcome picked. */
export type DoorStep = 'choose' | 'reconnect' | 'keep' | 'cancel' | 'remove' | 'disconnect';

/** The steps each outcome walks after the choice. */
const OUTCOME_STEPS: Readonly<Record<Outcome, readonly DoorStep[]>> = {
    moved: ['reconnect'],
    stop: ['keep'],
    leave: ['cancel', 'remove', 'disconnect'],
};

/** Each step's name, in the list on the side and over its pane. */
const STEP_TITLES: Readonly<Record<DoorStep, string>> = {
    choose: msg('Choose what to do'),
    reconnect: msg('Connect this store again'),
    keep: msg('Disconnect this store'),
    cancel: msg('Cancel your plan'),
    remove: msg('Take our products off your storefront'),
    disconnect: msg('Disconnect this store'),
};

/**
 * The window's steps for an outcome: the choice first, then the outcome's own.
 *
 * @param outcome The outcome picked.
 * @returns The steps, in order.
 */
export function stepsOf(outcome: Outcome): DoorStep[] {
    return ['choose', ...OUTCOME_STEPS[outcome]];
}

/**
 * A step's name.
 *
 * @param step The step.
 * @returns Its name, translated.
 */
export function stepTitle(step: DoorStep): string {
    return t(STEP_TITLES[step]);
}
