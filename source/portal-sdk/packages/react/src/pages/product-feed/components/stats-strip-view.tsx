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

import { t } from '../../../i18n/index';
import type { ProductDetailPayload } from '../api';

/**
 * The strip of wholesale figures: the cheapest cost, the highest only when it differs, total stock, and the sources.
 *
 * @param props The product's stats.
 * @returns The strip's markup.
 */
export function StatsStripView({ stats }: { stats: ProductDetailPayload['stats'] }) {
    return (
        <div className="pf-stats">
            <StatCell
                label={t('Cheapest cost')}
                value={stats.cheapest_cost !== null ? `$${stats.cheapest_cost}` : t('None')}
            />
            {stats.highest_cost !== null && stats.highest_cost !== stats.cheapest_cost && (
                <StatCell
                    label={t('Highest cost')}
                    value={`$${stats.highest_cost}`}
                />
            )}
            <StatCell label={t('Total stock')} value={String(stats.total_stock)} />
            <StatCell
                label={stats.source_count === 1 ? t('Source') : t('Sources')}
                value={String(stats.source_count)}
            />
        </div>
    );
}

/** One figure and its caption. */
function StatCell({ label, value }: { label: string; value: string }) {
    return (
        <div className="pf-stat-cell">
            <div className="pf-stat-label">{label}</div>
            <div className="pf-stat-value">{value}</div>
        </div>
    );
}
