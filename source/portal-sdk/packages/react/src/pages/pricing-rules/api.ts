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
import { api } from '../../redux/api';

/** What a rule's markup starts from. */
export type MarkupBase = 'cost' | 'msrp' | 'map_then_cost' | 'map_then_msrp';

/** The 422 the server answers with when a rule matches nothing; echoing `acknowledge_zero_match` saves it anyway. */
export type ZeroMatchError = {
    error: 'zero_match_confirmation_required';
    message: string;
    acknowledge_field: 'acknowledge_zero_match';
};

/** One pricing rule as the server stores it. */
export type PricingRule = {
    id: number;
    name: string;
    markup_percentage: number | null;
    markup_value_fixed: number | null;
    apply_markup_price_to: MarkupBase;
    apply_only_when_has_map: boolean;
    /** Skip a product with no MSRP instead of pricing it from cost. Set by the "below MSRP" and "MSRP" prices. */
    apply_only_when_has_msrp: boolean;
    /** Per-rule MAP floor override: null inherits the store setting. Carried through an edit untouched. */
    enforce_map_floor: boolean | null;
    categories: number[];
    manufacturers: number[];
    product_classes: number[];
    distributors: string[];
    upcs: string[];
    from_price: number | null;
    to_price: number | null;
    sort_order: number;
    disabled: boolean;
};

/** What a create, update or preview sends. */
export type PricingRuleInput = Omit<PricingRule, 'id' | 'apply_only_when_has_msrp' | 'enforce_map_floor'> &
    Partial<Pick<PricingRule, 'apply_only_when_has_msrp' | 'enforce_map_floor'>> & {
        /** Echoed back after the merchant is told the rule matches nothing. */
        acknowledge_zero_match?: boolean;
        /** On a create and its preview: ignore `sort_order` and place the rule directly above the first broader rule. */
        auto_place?: boolean;
    };

const pricingRulesApi = api.injectEndpoints({
    overrideExisting: false,
    endpoints: build => ({
        getPricingRules: build.query<{ rules: PricingRule[] }, void>({
            query: () => ({ url: '/data-feed/pricing-rules' }),
            providesTags: result =>
                result
                    ? [
                          ...result.rules.map(({ id }) => ({ type: 'PricingRule' as const, id })),
                          { type: 'PricingRule' as const, id: 'LIST' },
                      ]
                    : [{ type: 'PricingRule' as const, id: 'LIST' }],
        }),

        createPricingRule: build.mutation<{ rule: PricingRule }, PricingRuleInput>({
            query: body => ({ url: '/data-feed/pricing-rules', method: 'POST', data: body }),
            invalidatesTags: [{ type: 'PricingRule', id: 'LIST' }],
        }),

        updatePricingRule: build.mutation<
            { rule: PricingRule },
            { id: number; body: PricingRuleInput }
        >({
            query: ({ id, body }) => ({
                url: `/data-feed/pricing-rules/${id}`,
                method: 'PUT',
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'PricingRule', id },
                { type: 'PricingRule', id: 'LIST' },
            ],
        }),

        deletePricingRule: build.mutation<void, { id: number }>({
            query: ({ id }) => ({ url: `/data-feed/pricing-rules/${id}`, method: 'DELETE' }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: 'PricingRule', id },
                { type: 'PricingRule', id: 'LIST' },
            ],
        }),

        /** What this draft would do, from the server's own projector. Writes nothing, cached nowhere. */
        previewPricingRule: build.mutation<
            { preview: RuleImpactPreview },
            { id?: number | null; body: PricingRuleInput }
        >({
            query: ({ id, body }) => ({
                url:
                    id != null
                        ? `/data-feed/pricing-rules/${id}/preview`
                        : '/data-feed/pricing-rules/preview',
                method: 'POST',
                data: body,
            }),
        }),

        reorderPricingRules: build.mutation<{ rules: PricingRule[] }, { orderedIds: number[] }>({
            query: ({ orderedIds }) => ({
                url: '/data-feed/pricing-rules/reorder',
                method: 'POST',
                data: { ordered_ids: orderedIds },
            }),
            invalidatesTags: [{ type: 'PricingRule', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetPricingRulesQuery,
    useCreatePricingRuleMutation,
    useUpdatePricingRuleMutation,
    useDeletePricingRuleMutation,
    useReorderPricingRulesMutation,
    usePreviewPricingRuleMutation,
} = pricingRulesApi;
