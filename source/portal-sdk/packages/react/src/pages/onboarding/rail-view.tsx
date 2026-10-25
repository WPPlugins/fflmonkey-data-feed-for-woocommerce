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

import type { RailStop } from './onboarding-model';
import { t } from '../../i18n/index';

/**
 * Where the merchant is, as named stops; the welcome is not a stop.
 *
 * @param props The stops as drawn.
 * @returns The rail.
 */
export function Rail({ stops }: { stops: RailStop[] }) {
    return (
        <ol className="ob-rail" aria-label={t('Setup progress')}>
            {stops.map(stop => (
                <li key={stop.id} className={`ob-rail__stop is-${stop.state}`} aria-current={stop.state === 'now' ? 'step' : undefined}>
                    <span className="ob-rail__n" aria-hidden="true">
                        {stop.state === 'done' ? '✓' : stop.number}
                    </span>
                    {stop.label}
                </li>
            ))}
        </ol>
    );
}
