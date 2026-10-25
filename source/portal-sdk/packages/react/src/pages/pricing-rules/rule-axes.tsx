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

import type { PricingRule } from './api';
import type { ScopeOptions } from './product-scope';
import { ruleAxisLines } from './rule-axis-lines';

type RuleAxesProps = {
    rule: PricingRule;
    options: ScopeOptions;
};

/**
 * What a rule narrows to, by name, under its name in the list. Nothing for a rule that names everything.
 *
 * @param props The rule and the vocabularies the names come from.
 * @returns One line per axis, or nothing.
 */
export function RuleAxes({ rule, options }: RuleAxesProps) {
    const lines = ruleAxisLines(rule, options);

    if (lines.length === 0) return null;

    return (
        <>
            {lines.map(line => (
                <div key={line}>
                    <small style={{ color: 'var(--ffl-dim)' }}>{line}</small>
                </div>
            ))}
        </>
    );
}
