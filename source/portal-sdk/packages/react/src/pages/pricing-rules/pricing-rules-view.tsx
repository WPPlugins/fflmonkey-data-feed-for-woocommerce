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

import type { Ref } from 'react';
import { Link } from 'react-router-dom';

import type { PricingRule } from './api';
import type { ScopeOptions } from './product-scope';
import { RulesTableSkeletonView } from './rules-table-skeleton-view';
import { RulesTableView } from './rules-table-view';
import { StorePricingSection } from './store-pricing';
import type { RuleDrag } from './use-rule-drag';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

type PricingRulesViewProps = {
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    hasLoaded: boolean;
    /** The element holding the rules, for the place restored on the way back from one. */
    listRef: Ref<HTMLDivElement>;
    ordered: PricingRule[];
    isReordering: boolean;
    options: ScopeOptions;
    drag: RuleDrag;
    onMove: (from: number, to: number) => void;
    onToggle: (rule: PricingRule) => void;
    onDelete: (id: number) => void;
};

/**
 * The pricing rules page: the list under the first-match rule, with Your markup in a box beside it.
 *
 * @param props The list's state and handlers.
 * @returns The page.
 */
export function PricingRulesView({
    isLoading,
    isError,
    error,
    hasLoaded,
    listRef,
    ordered,
    isReordering,
    options,
    drag,
    onMove,
    onToggle,
    onDelete,
}: PricingRulesViewProps) {
    return (
        <div className="content-wrapper pr-with-side" ref={listRef}>
            <StorePricingSection />

            <div className="pr-side-main">
                <div className="content-header">
                    <h3>{t('Pricing rules')}</h3>
                    <Link className="button" to="/data-feed/pricing-rules/new">
                        {t('+ Add new')}
                    </Link>
                </div>

                <p className="content-description pr-lead">
                    {t('Each rule names some products and the price they sell at, from your cost, the MSRP or the MAP. Products no rule names get your markup.')}
                </p>

                <p className="content-description">
                    {t('Only one rule prices a product: the first one from the top that fits it. Drag a rule to change the order.')}
                </p>

                {isLoading && <RulesTableSkeletonView />}
                {isError && (
                    <div className="notice notice-error">
                        <p>{explainFailure(error, t('Failed to load rules.'))}</p>
                    </div>
                )}

                {hasLoaded && (
                    <RulesTableView
                        ordered={ordered}
                        isReordering={isReordering}
                        options={options}
                        drag={drag}
                        onMove={onMove}
                        onToggle={onToggle}
                        onDelete={onDelete}
                    />
                )}
            </div>
        </div>
    );
}
