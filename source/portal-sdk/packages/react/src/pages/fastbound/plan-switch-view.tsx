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

import type { PlanSwitchChoice } from './subscription-model';
import type { FastBoundInterval } from '../settings/fastbound-billing-api';
import { t } from '../../i18n/index';

type PlanSwitchViewProps = {
    choices: PlanSwitchChoice[];
    chosen: FastBoundInterval;
    onChoose: (interval: FastBoundInterval) => void;
};

/**
 * Monthly or Yearly: one segment each, the chosen one raised in white, the yearly saving beside its name. Each segment
 * is a radio, so the arrow keys move between them.
 *
 * @param props The segments, the one chosen, and what choosing one does.
 * @returns The switch.
 */
export function PlanSwitchView({ choices, chosen, onChoose }: PlanSwitchViewProps) {
    return (
        <div className="gs-switch" role="radiogroup" aria-label={t('How do you want to pay?')}>
            {choices.map(choice => (
                <label key={choice.interval} className={choice.interval === chosen ? 'gs-switch__segment is-chosen' : 'gs-switch__segment'}>
                    <input
                        type="radio"
                        className="gs-sr"
                        name="fastbound-interval"
                        value={choice.interval}
                        checked={choice.interval === chosen}
                        onChange={() => onChoose(choice.interval)}
                    />
                    {choice.label}
                    {choice.saving !== null && <span className="gs-switch__saving">{choice.saving}</span>}
                </label>
            ))}
        </div>
    );
}
