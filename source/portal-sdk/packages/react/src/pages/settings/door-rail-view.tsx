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


import { type DoorStep, stepTitle } from './door-steps-model';

type DoorRailViewProps = {
    steps: DoorStep[];
    stepIndex: number;
};

/**
 * The steps down the window's side: those passed ticked, the one on screen in bold, the rest waiting.
 *
 * @param props The steps and the one on screen.
 * @returns The list.
 */
export function DoorRailView({ steps, stepIndex }: DoorRailViewProps) {
    return (
        <ol className="sp-rail">
            {steps.map((step, index) => {
                const isDone = index < stepIndex;
                const isNow = index === stepIndex;

                return (
                    <li key={step} className={isDone ? 'is-done' : isNow ? 'is-now' : undefined} aria-current={isNow ? 'step' : undefined}>
                        <span className="sp-rail__num" aria-hidden="true">{isDone ? '✓' : index + 1}</span>
                        {stepTitle(step)}
                    </li>
                );
            })}
        </ol>
    );
}
