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
import { PricingRuleFormView } from './rule-form-view';
import { useRuleForm, type SubmitRule } from './use-rule-form';

type PricingRuleFormProps = {
    initial: PricingRule | null;
    /** The licence's rules, to name the one that takes a product first. */
    rules: PricingRule[];
    /** Sent on an edit only; a new rule is placed by the server. */
    nextSortOrder: number;
    onCancel: () => void;
    onSubmit: SubmitRule;
    submitting: boolean;
    /** How long typing must pause before the examples refresh. Tests pass 0. */
    previewDelayMs?: number;
};

/**
 * Add or edit a pricing rule: which products, what they sell at, and real products priced as the shop will show them.
 *
 * @param props The rule being edited, the licence's rules, and the save and cancel handlers.
 * @returns The form.
 */
export function PricingRuleForm({
    initial,
    rules,
    nextSortOrder,
    onCancel,
    onSubmit,
    submitting,
    previewDelayMs = 450,
}: PricingRuleFormProps) {
    const form = useRuleForm({ initial, nextSortOrder, onSubmit, previewDelayMs });

    return (
        <PricingRuleFormView
            idBase={form.idBase}
            options={form.options}
            products={form.products}
            name={form.name}
            onNameChange={form.setName}
            autoName={form.autoName}
            price={form.price}
            preview={form.preview}
            hasNoDistributors={form.hasNoDistributors}
            footnote={form.footnote}
            initialId={initial?.id ?? null}
            rules={rules}
            submitting={submitting}
            onSubmit={form.submit}
            onCancel={onCancel}
        />
    );
}
