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

import type { ScopeOptions } from './product-scope';
import type { ProductSentenceState } from './use-product-sentence';
import { CodeListBox, ConditionSentence, RuleModeTabs } from '../restrictions/rule-modal/sentence-view';
import { t } from '../../i18n/index';

type ProductSentenceViewProps = {
    products: ProductSentenceState;
    options: ScopeOptions;
};

/**
 * "Which products?" in the exclusion's words: "Price products where" and its conditions, or a pasted list of UPCs or SKUs.
 *
 * @param props The sentence and the names its conditions pick from.
 * @returns The tabs, the sentence or the list, and what a save keeps or refuses.
 */
export function ProductSentenceView({ products, options }: ProductSentenceViewProps) {
    const { sentence } = products;

    return (
        <div className="rm-body pr-sentence">
            <RuleModeTabs label={t('Which products to price')} mode={sentence.mode} onMode={products.setMode} />

            {sentence.mode === 'match' ? (
                <ConditionSentence
                    lead={t('Price products where')}
                    conditions={sentence.conditions}
                    fields={products.fields}
                    options={options}
                    areOptionsLoading={options.isLoading}
                    canAdd={products.canAddCondition}
                    onField={products.setField}
                    onChange={products.setCondition}
                    onRemove={products.removeCondition}
                    onAdd={products.addCondition}
                />
            ) : (
                <CodeListBox codes={sentence.codes} missingWords={products.missingWords} onCodes={products.setCodes} onCsv={products.chooseCsv} />
            )}

            {products.keptWords && <p className="rm-kept">{products.keptWords}</p>}

            {products.problem && (
                <div className="notice notice-error inline">
                    <p>{products.problem}</p>
                </div>
            )}
        </div>
    );
}
