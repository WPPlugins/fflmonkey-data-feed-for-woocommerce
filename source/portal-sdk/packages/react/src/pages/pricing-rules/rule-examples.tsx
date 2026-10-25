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

import type { RuleImpactPreview } from '../../components/rule-preview';
import type { PricingRule } from './api';
import type { PriceFields } from './price-shape';
import { RuleExamplesView } from './rule-examples-view';
import { useRuleExamples } from './use-rule-examples';

type RuleExamplesProps = {
    preview: RuleImpactPreview | null;
    isStale: boolean;
    isWaiting: boolean;
    error: string | null;
    initialId: number | null;
    rules: PricingRule[];
    fields: PriceFields | null;
    isFloorOn: boolean;
};

/**
 * Real products priced as the shop will show them, from the server's own projector.
 *
 * @param props The latest preview and its state, the rule being edited, the licence's rules, the price and the floor.
 * @returns The examples.
 */
export function RuleExamples({ preview, isStale, isWaiting, error, initialId, rules, fields, isFloorOn }: RuleExamplesProps) {
    const examples = useRuleExamples(preview, initialId, rules, fields, isFloorOn);

    return (
        <RuleExamplesView
            rows={examples.rows}
            isAnyRaised={examples.isAnyRaised}
            isStale={isStale}
            isWaiting={isWaiting}
            error={error}
            hasPreview={preview !== null}
        />
    );
}
