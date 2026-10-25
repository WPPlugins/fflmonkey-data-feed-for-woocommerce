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

import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { AdvancedPriceControls } from './advanced-price-controls';
import type { PricingRule } from './api';
import type { ScopeOptions } from './product-scope';
import { ProductSentenceView } from './product-sentence-view';
import { RuleExamples } from './rule-examples';
import { ScopeCount } from './scope-count';
import { SimplePriceControls } from './simple-price-controls';
import type { PriceMode } from './use-price-mode';
import type { ProductSentenceState } from './use-product-sentence';
import type { RulePreviewState } from './use-rule-preview';
import type { StoreFootnote } from './use-store-footnote';
import { t } from '../../i18n/index';

type PricingRuleFormViewProps = {
    idBase: string;
    options: ScopeOptions;
    products: ProductSentenceState;
    name: string;
    onNameChange: (name: string) => void;
    autoName: string;
    price: PriceMode;
    preview: RulePreviewState;
    /** The store has chosen no distributor, so an empty catalogue says to connect one. */
    hasNoDistributors: boolean;
    footnote: StoreFootnote;
    initialId: number | null;
    rules: PricingRule[];
    submitting: boolean;
    onSubmit: (event: FormEvent) => void;
    onCancel: () => void;
};

/**
 * The rule form's markup: which products, what price, the name and the actions on the left, the examples on the right.
 *
 * @param props Everything the form renders from and its handlers.
 * @returns The form.
 */
export function PricingRuleFormView({
    idBase,
    options,
    products,
    name,
    onNameChange,
    autoName,
    price,
    preview,
    hasNoDistributors,
    footnote,
    initialId,
    rules,
    submitting,
    onSubmit,
    onCancel,
}: PricingRuleFormViewProps) {
    return (
        <form className="pr-rule-form" onSubmit={onSubmit} aria-label={t('Pricing rule')}>
            <div className="pr-editor-main">
            <section className="pr-q">
                <h5 className="pr-q-title">{t('Which products?')}</h5>
                <ProductSentenceView products={products} options={options} />
                <ScopeCount preview={preview.preview} hasNoDistributors={hasNoDistributors} />
            </section>

            <section className="pr-q">
                <h5 className="pr-q-title">{t('What should they sell at?')}</h5>

                {price.mode === 'simple' ? (
                    <SimplePriceControls draft={price.simple} onPatch={price.patchSimple} idBase={idBase} />
                ) : (
                    <AdvancedPriceControls draft={price.advanced} onPatch={price.patchAdvanced} idBase={idBase} />
                )}

                <p className="pr-mode-switch">
                    {price.mode === 'simple' ? (
                        <button type="button" className="pr-link" onClick={price.toAdvanced}>
                            {t('Advanced pricing')}
                        </button>
                    ) : price.canReturnToSimple ? (
                        <button type="button" className="pr-link" onClick={price.toSimple}>
                            {t('Use the simple price')}
                        </button>
                    ) : (
                        <span className="pr-muted">{t('This price can only be written with the advanced controls.')}</span>
                    )}
                </p>
            </section>

            <div className="pr-name">
                <label htmlFor={`${idBase}-name`}>
                    {t('Name')} <span className="pr-muted">{t('optional')}</span>
                </label>
                <input
                    id={`${idBase}-name`}
                    type="text"
                    className="input input-full"
                    maxLength={120}
                    placeholder={autoName}
                    value={name}
                    onChange={event => onNameChange(event.currentTarget.value)}
                />
            </div>

            <div className="pr-actions">
                <button type="submit" className="button-primary" disabled={submitting || price.fields === null}>
                    {submitting ? t('Saving…') : t('Save rule')}
                </button>
                <button type="button" className="button-secondary" onClick={onCancel}>
                    {t('Cancel')}
                </button>
                {price.problem && <span className="pr-muted">{price.problem}</span>}
            </div>
            </div>

            <section className="pr-q pr-editor-side">
                <h5 className="pr-q-title">{t('Examples')}</h5>
                <RuleExamples
                    preview={preview.preview}
                    isStale={preview.isStale}
                    isWaiting={price.fields === null}
                    error={preview.error}
                    initialId={initialId}
                    rules={rules}
                    fields={price.fields}
                    isFloorOn={footnote.isFloorOn}
                />
                <p className="pr-foot">
                    {t('Prices include your store settings: {rounding}', { rounding: footnote.rounding })}
                    {footnote.isFloorOn ? t(', and never below MAP') : ''}.{' '}
                    <Link to="/data-feed/pricing-rules">{t('Change')}</Link>
                </p>
            </section>
        </form>
    );
}
