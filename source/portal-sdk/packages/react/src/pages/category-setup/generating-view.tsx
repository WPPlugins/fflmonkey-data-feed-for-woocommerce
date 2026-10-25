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

import { useTickingSteps } from './use-ticking-steps';

/** The skeleton tree's rows: how far each is indented, and how wide. */
const SKELETON = [0, 1, 1, 0, 1, 0, 1, 1].map((level, index) => ({ level, width: 30 + ((index * 17) % 40) }));

/** The proposal being drafted: its steps ticking off over a skeleton of the tree. */
export function GeneratingView({ steps }: { steps: string[] }) {
    const at = useTickingSteps(steps.length);

    return (
        <section className="cs-thinking" aria-busy="true" aria-live="polite">
            <ul className="cs-thinking__steps">
                {steps.map((step, index) => (
                    <li key={step} className={index < at ? 'is-done' : index === at ? 'is-now' : undefined}>
                        <span className="cs-step-icon" aria-hidden="true" />
                        <span>{step}</span>
                    </li>
                ))}
            </ul>
            <div className="cs-skeleton" aria-hidden="true">
                {SKELETON.map((row, index) => (
                    <span key={index} style={{ marginLeft: row.level * 22, width: `${row.width}%` }} />
                ))}
            </div>
        </section>
    );
}
