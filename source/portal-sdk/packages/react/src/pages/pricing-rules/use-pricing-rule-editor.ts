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

import { useParams } from 'react-router-dom';

import { useListReturn } from '../../shared/use-list-return';
import { useGetPricingRulesQuery } from './api';
import { useSaveRule } from './use-save-rule';
import { t } from '../../i18n/index';

/** Where the list lives. */
export const PRICING_RULES_PATH = '/data-feed/pricing-rules';

/**
 * One rule on its own page: new at `/new`, otherwise the rule the URL names, looked up in the licence's own rules.
 *
 * @returns The rule being edited, the list it came from, the page's state, the way back to the list and the handlers.
 */
export function usePricingRuleEditor() {
    const { id } = useParams<{ id?: string }>();
    const listReturn = useListReturn(PRICING_RULES_PATH);
    const { currentData, isFetching, isError, error } = useGetPricingRulesQuery();

    const isNew = id === undefined;
    const ruleId = isNew ? null : Number(id);
    const rules = currentData?.rules ?? [];
    const editing = ruleId === null ? null : (rules.find(rule => rule.id === ruleId) ?? null);

    const backToList = listReturn.goBack;
    const saveRule = useSaveRule(editing, backToList);

    return {
        title: isNew ? t('New pricing rule') : editing ? editing.name : t('Pricing rule'),
        isLoading: isFetching && !currentData,
        isError,
        error,
        hasLoaded: currentData !== undefined,
        isNew,
        editing,
        rules,
        isSaving: saveRule.isSaving,
        backLink: { href: listReturn.href, onClick: listReturn.onClick },
        backToList,
        submit: saveRule.submit,
    };
}
