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

import { PricingRulesView } from './pricing-rules-view';
import { usePricingRulesPage } from './use-pricing-rules-page';
import { DistributorGateView } from '../../shared/distributor-gate-view';
import { gateWords } from '../../shared/distributor-gate-words';
import { useDistributorGate } from '../../shared/use-distributor-gate';

/**
 * Pricing rules: the list, under the store-wide pricing every product gets. Adding or editing a rule is its own page.
 * With no distributor chosen, the page waits behind the distributor gate.
 *
 * @returns The page.
 */
export function PricingRules() {
    const page = usePricingRulesPage();
    const gate = useDistributorGate();

    if (gate.isGated) {
        return <DistributorGateView {...gateWords('pricing', page.ordered.length)} shape="rows" distributorsLink={gate.distributorsLink} />;
    }

    return (
        <PricingRulesView
            isLoading={page.isLoading}
            isError={page.isError}
            error={page.error}
            hasLoaded={page.hasLoaded}
            listRef={page.listRef}
            ordered={page.ordered}
            isReordering={page.isReordering}
            options={page.options}
            drag={page.drag}
            onMove={page.move}
            onToggle={page.toggle}
            onDelete={page.remove}
        />
    );
}
