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
import { cappedCount, formatCount } from './rule-numbers';
import { t } from '../../i18n/index';

type ScopeCountProps = {
    preview: RuleImpactPreview | null;
    /** True once the licence is known to have no distributors selected; false while it is unknown. */
    hasNoDistributors: boolean;
};

/**
 * How many products the filters name, under the filter buttons. An upper bound when the rule also checks each offer.
 * With no product in the catalogue, never a count of nothing: what to do first when the store has chosen no distributor, and
 * otherwise that nothing matches yet, since chosen distributors can have nothing published for a while.
 *
 * @param props The latest preview, or null before the first, and whether the store has chosen no distributor.
 * @returns The count line, or nothing.
 */
export function ScopeCount({ preview, hasNoDistributors }: ScopeCountProps) {
    if (preview === null) return null;

    if (preview.catalog_count === 0) {
        return <p className="pr-count is-warning">{hasNoDistributors ? t('Connect a distributor first.') : t('No product in your catalogue matches these yet.')}</p>;
    }
    if (!preview.narrowed) {
        return <p className="pr-count">{t('Any of the {count} products your distributors carry', { count: formatCount(preview.catalog_count) })}</p>;
    }
    if (preview.zero_match) {
        return <p className="pr-count is-warning">{t('No product in your catalogue matches these yet.')}</p>;
    }

    return (
        <p className="pr-count">
            {preview.scope_exact ? '' : t('Up to') + ' '}
            <strong>{cappedCount(preview.scope_count, preview.scope_capped)}</strong> {preview.scope_count === 1 ? t('product') : t('products')}
        </p>
    );
}
