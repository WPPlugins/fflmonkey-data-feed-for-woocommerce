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

import type { MarkupBase } from './api';
import { MARKUP_BASES } from './price-shape';
import type { AdvancedDraft } from './rule-drafts';
import { t } from '../../i18n/index';

type AdvancedPriceControlsProps = {
    draft: AdvancedDraft;
    onPatch: (patch: Partial<AdvancedDraft>) => void;
    idBase: string;
};

/**
 * Every stored price field: the base, a signed percentage, signed dollars, and the two "only when" gates.
 *
 * @param props The draft as typed, the patch handler and the id prefix.
 * @returns The controls.
 */
export function AdvancedPriceControls({ draft, onPatch, idBase }: AdvancedPriceControlsProps) {
    return (
        <div className="pr-advanced">
            <div className="pr-advanced-row">
                <label htmlFor={`${idBase}-base`}>{t('Start from')}</label>
                <select
                    id={`${idBase}-base`}
                    className="select"
                    value={draft.base}
                    onChange={event => onPatch({ base: event.currentTarget.value as MarkupBase })}
                >
                    {MARKUP_BASES.map(base => (
                        <option key={base.value} value={base.value}>
                            {t(base.label)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="pr-advanced-row">
                <label htmlFor={`${idBase}-pct`}>{t('Then add')}</label>
                <span className="pr-money">
                    <input
                        id={`${idBase}-pct`}
                        type="number"
                        className="input pr-sell-amount"
                        step="0.01"
                        placeholder="0"
                        value={draft.percentage}
                        onChange={event => onPatch({ percentage: event.currentTarget.value })}
                    />
                    <span aria-hidden="true">%</span>
                </span>
                <label htmlFor={`${idBase}-fix`}>{t('and')}</label>
                <span className="pr-money">
                    <span aria-hidden="true">$</span>
                    <input
                        id={`${idBase}-fix`}
                        type="number"
                        className="input pr-sell-amount"
                        step="0.01"
                        placeholder="0.00"
                        value={draft.fixedAmount}
                        onChange={event => onPatch({ fixedAmount: event.currentTarget.value })}
                    />
                </span>
            </div>
            <p className="pr-note">{t('The percentage goes on first, then the dollars. A negative number takes off.')}</p>
            <label className="pr-check">
                <input
                    type="checkbox"
                    checked={draft.onlyWithMap}
                    onChange={event => onPatch({ onlyWithMap: event.currentTarget.checked })}
                />
                {t('Only when the product has a MAP above my cost')}
            </label>
            <label className="pr-check">
                <input
                    type="checkbox"
                    checked={draft.onlyWithMsrp}
                    onChange={event => onPatch({ onlyWithMsrp: event.currentTarget.checked })}
                />
                {t('Only when the product has an MSRP')}
            </label>
        </div>
    );
}
