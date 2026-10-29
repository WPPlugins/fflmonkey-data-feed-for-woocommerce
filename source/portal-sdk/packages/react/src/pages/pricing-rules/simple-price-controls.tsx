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

import Select from 'react-select';

import { PRICE_UNITS, unitTakesAmount, type PriceUnit } from './price-shape';
import type { SimpleDraft } from './rule-drafts';
import { t } from '../../i18n/index';

type SimplePriceControlsProps = {
    draft: SimpleDraft;
    onPatch: (patch: Partial<SimpleDraft>) => void;
    idBase: string;
};

/**
 * "Sell at [amount] [unit]", with the optional dollars on top and a note for the units that skip products.
 *
 * @param props The draft as typed, the patch handler and the id prefix.
 * @returns The controls.
 */
export function SimplePriceControls({ draft, onPatch, idBase }: SimplePriceControlsProps) {
    return (
        <>
            <div className="pr-sell">
                <span>{t('Sell at')}</span>
                {unitTakesAmount(draft.unit) && (
                    <>
                        <label className="pr-sr-only" htmlFor={`${idBase}-amount`}>
                            {t('Amount')}
                        </label>
                        <input
                            id={`${idBase}-amount`}
                            type="number"
                            className="input pr-sell-amount"
                            min="0"
                            step="0.01"
                            placeholder={draft.unit === 'fix_cost' ? 'e.g. 20' : 'e.g. 25'}
                            value={draft.amount}
                            onChange={event => onPatch({ amount: event.currentTarget.value })}
                        />
                    </>
                )}
                <label className="pr-sr-only" htmlFor={`${idBase}-unit`}>
                    {t('Measured from')}
                </label>
                <UnitSelect inputId={`${idBase}-unit`} value={draft.unit} onChange={unit => onPatch({ unit })} />
            </div>

            {draft.unit === 'pct_cost' &&
                (draft.showPlus ? (
                    <div className="pr-sell-more">
                        <label htmlFor={`${idBase}-plus`}>{t('plus')}</label>
                        <span className="pr-money">
                            <span aria-hidden="true">$</span>
                            <input
                                id={`${idBase}-plus`}
                                type="number"
                                className="input"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={draft.plus}
                                onChange={event => onPatch({ plus: event.currentTarget.value })}
                            />
                        </span>
                        <span className="pr-muted">{t('added after the percentage')}</span>
                    </div>
                ) : (
                    <p className="pr-sell-more">
                        <button type="button" className="pr-link" onClick={() => onPatch({ showPlus: true })}>
                            {t('+ Add a dollar amount too')}
                        </button>
                    </p>
                ))}

            {draft.unit === 'map' && (
                <p className="pr-note">{t('Products without a MAP above your cost are skipped and left to your other rules.')}</p>
            )}
            {(draft.unit === 'msrp' || draft.unit === 'pct_msrp') && (
                <p className="pr-note">{t('Products without an MSRP are skipped and left to your other rules.')}</p>
            )}
        </>
    );
}

type UnitChoice = { value: PriceUnit; label: string };

type UnitSelectProps = { inputId: string; value: PriceUnit; onChange: (unit: PriceUnit) => void };

/**
 * What the amount is measured from, as the screens' other pickers draw a choice: no search box.
 *
 * @param props          The picker's input id, the unit chosen and its change.
 * @param props.inputId  The id the label names.
 * @param props.value    The unit chosen.
 * @param props.onChange Takes the unit picked.
 * @returns The picker.
 */
function UnitSelect({ inputId, value, onChange }: UnitSelectProps) {
    const choices: UnitChoice[] = PRICE_UNITS.map(unit => ({ value: unit.value, label: t(unit.label) }));

    return (
        <Select<UnitChoice, false>
            inputId={inputId}
            className="ts-rs pr-sell-unit"
            classNamePrefix="ts-rs"
            isSearchable={false}
            options={choices}
            value={choices.find(choice => choice.value === value) ?? null}
            onChange={choice => choice && onChange(choice.value)}
        />
    );
}
