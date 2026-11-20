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
import Select from 'react-select';

import { OTHER_MARGIN, OTHER_ROUNDING, type PricingChoice } from './store-pricing-model';
import { t } from '../../i18n/index';

type MarginFieldProps = {
    margin: string;
    choices: PricingChoice[];
    /** The choice the picker shows: a preset's value, or Other. */
    chosen: string;
    marginInput: Ref<HTMLInputElement>;
    onChoose: (choice: string) => void;
    onType: (margin: string) => void;
};

type RoundingFieldProps = {
    choices: PricingChoice[];
    chosen: string;
    other: string;
    onChoose: (choice: string) => void;
    onType: (other: string) => void;
};

type MapFloorFieldProps = {
    isOn: boolean;
    /** The store never chose, so the switch shows the default. */
    isDefault: boolean;
    onToggle: () => void;
};

type ChoicePickerProps = {
    inputId: string;
    choices: PricingChoice[];
    chosen: string;
    onChoose: (choice: string) => void;
};

/**
 * The markup as a picker of the setup's presets and Other, which shows a box for the number.
 *
 * @param props The margin as typed, the choices, the one shown, the box's ref, and the handlers.
 * @returns The margin field.
 */
export function MarginField({ margin, choices, chosen, marginInput, onChoose, onType }: MarginFieldProps) {
    return (
        <div className="pr-store-field">
            <label className="pr-store-label" htmlFor="default-margin-select">{t('Markup on your cost')}</label>
            <div className="pr-store-choice">
                <ChoicePicker inputId="default-margin-select" choices={choices} chosen={chosen} onChoose={onChoose} />
                {chosen === OTHER_MARGIN && (
                    <>
                        <input
                            id="default-margin-input"
                            ref={marginInput}
                            type="number"
                            className="input pr-store-number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={margin}
                            onChange={event => onType(event.currentTarget.value)}
                            aria-label={`${t('Your markup')} ${t('% over cost')}`}
                        />
                        <span className="pr-store-unit" aria-hidden="true">%</span>
                    </>
                )}
            </div>
        </div>
    );
}

/**
 * The price ending as a picker of the named endings and Other, which shows a box for any other rounding.
 *
 * @param props The choices, the one chosen, the Other box's text, and the handlers.
 * @returns The rounding field.
 */
export function RoundingField({ choices, chosen, other, onChoose, onType }: RoundingFieldProps) {
    return (
        <div className="pr-store-field">
            <label className="pr-store-label" htmlFor="price-rounding-select">{t('Price ending')}</label>
            <div className="pr-store-choice">
                <ChoicePicker inputId="price-rounding-select" choices={choices} chosen={chosen} onChoose={onChoose} />
                {chosen === OTHER_ROUNDING && (
                    <input
                        type="text"
                        inputMode="decimal"
                        className="input pr-store-other"
                        aria-label={t('Other rounding: an ending under 1, or a step of 1 or more')}
                        placeholder={t('0.49 or 10')}
                        value={other}
                        onChange={event => onType(event.currentTarget.value)}
                    />
                )}
            </div>
        </div>
    );
}

/**
 * Never below MAP as a switch, its description under its name.
 *
 * @param props Whether the floor is on, whether that is the default, and the toggle.
 * @returns The MAP floor field.
 */
export function MapFloorField({ isOn, isDefault, onToggle }: MapFloorFieldProps) {
    return (
        <div className="pr-store-switch">
            <button
                id="map-floor-switch"
                type="button"
                role="switch"
                className="pr-switch"
                aria-checked={isOn}
                aria-describedby="map-floor-description"
                onClick={onToggle}
            />
            <span className="pr-store-switch-text">
                <label htmlFor="map-floor-switch">
                    {t('Never below MAP')}
                    {isDefault && <small> {t('(default)')}</small>}
                </label>
                <span id="map-floor-description">{t('A price that would land under the distributor’s minimum advertised price is raised to it.')}</span>
            </span>
        </div>
    );
}

/**
 * One of the box's pickers, drawn as the screens' other pickers are: no search box.
 *
 * @param props The id its label names, the choices, the one chosen, and the handler.
 * @returns The picker.
 */
function ChoicePicker({ inputId, choices, chosen, onChoose }: ChoicePickerProps) {
    return (
        <Select<PricingChoice, false>
            inputId={inputId}
            className="ts-rs pr-store-select"
            classNamePrefix="ts-rs"
            isSearchable={false}
            options={choices}
            value={choices.find(choice => choice.value === chosen) ?? null}
            onChange={choice => choice && onChoose(choice.value)}
        />
    );
}
