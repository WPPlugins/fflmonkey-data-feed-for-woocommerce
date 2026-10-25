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

import { EXAMPLE_COST, EXAMPLE_MAP, usd, type ExamplePrice } from './store-pricing-model';
import { t } from '../../i18n/index';

type StorePricingExampleProps = {
    example: ExamplePrice;
};

/**
 * One price walked through the three settings, so a change reads as money.
 *
 * @param props The example price at each step.
 * @returns The example sentence.
 */
export function StorePricingExample({ example }: StorePricingExampleProps) {
    return (
        <p className="pr-store-example" aria-live="polite">
            {t('Example, a 9mm pistol: cost {amount}', { amount: usd(EXAMPLE_COST) })}
            {example.isMarginKnown ? ` + ${example.percent}% = ${usd(example.marked)}` : t(', no margin')}
            {example.isRounded && ` → ${t('rounded {amount}', { amount: usd(example.rounded) })}`}
            {example.isRaised && <span className="pr-store-raised">{` → ${t('{amount} raised to MAP', { amount: usd(EXAMPLE_MAP) })}`}</span>}
            {' · '}
            <strong>
                {t('sells at {amount}', { amount: usd(example.sells) })}
                {example.isUnderMap ? ', ' + t('under its {amount} MAP', { amount: usd(EXAMPLE_MAP) }) : ''}
            </strong>
        </p>
    );
}
