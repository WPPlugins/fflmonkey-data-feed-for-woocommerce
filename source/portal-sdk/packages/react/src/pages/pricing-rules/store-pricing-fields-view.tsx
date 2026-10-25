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

import { PRESETS } from '../onboarding/markup-model';
import { OTHER_ROUNDING, ROUNDING_CHOICES, type StorePricingDraft } from './store-pricing-model';
import { t } from '../../i18n/index';

type MarginFieldProps = {
    margin: string;
    marginInput: Ref<HTMLInputElement>;
    onPatch: (patch: Partial<StorePricingDraft>) => void;
};

type RoundingFieldProps = {
    draft: StorePricingDraft;
    onPatch: (patch: Partial<StorePricingDraft>) => void;
};

/**
 * The default margin as the setup asks it: preset buttons and an Other box that always holds the number.
 *
 * @param props The margin as typed, the box's ref, and the change handler.
 * @returns The margin field.
 */
export function MarginField({ margin, marginInput, onPatch }: MarginFieldProps) {
    const isPreset = PRESETS.some(preset => String(preset) === margin);

    return (
        <fieldset className="ob-field">
            <legend className="ob-field__label">{t('Markup on your cost')}</legend>
            <div className="ob-presets">
                {PRESETS.map(preset => (
                    <button
                        key={preset}
                        type="button"
                        className={`ob-preset${String(preset) === margin ? ' is-on' : ''}`}
                        aria-pressed={String(preset) === margin}
                        onClick={() => onPatch({ margin: String(preset) })}
                    >
                        {preset}%
                    </button>
                ))}
                <label className={`ob-custom${margin !== '' && !isPreset ? ' is-on' : ''}`}>
                    <span className="ob-custom__label">{t('Other')}</span>
                    <input
                        id="default-margin-input"
                        ref={marginInput}
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={margin}
                        onChange={event => onPatch({ margin: event.currentTarget.value })}
                        aria-label={`${t('Default margin')} ${t('% over cost')}`}
                    />
                    <span className="ob-custom__unit" aria-hidden="true">%</span>
                </label>
            </div>
        </fieldset>
    );
}

/**
 * The price ending as the setup asks it: one button per ending, then Other with its box.
 *
 * @param props The draft and the change handler.
 * @returns The rounding field.
 */
export function RoundingField({ draft, onPatch }: RoundingFieldProps) {
    return (
        <fieldset className="ob-field">
            <legend className="ob-field__label">{t('Price ending')}</legend>
            <div className="ob-presets">
                {ROUNDING_CHOICES.map(choice => (
                    <label key={choice.value || 'none'} className={`ob-preset ob-ending${draft.choice === choice.value ? ' is-on' : ''}`}>
                        <input
                            type="radio"
                            name="price-rounding"
                            value={choice.value}
                            checked={draft.choice === choice.value}
                            onChange={() => onPatch({ choice: choice.value })}
                            aria-label={t(choice.label)}
                        />
                        {choice.short ?? t(choice.label)}
                    </label>
                ))}
                <label className={`ob-preset ob-ending${draft.choice === OTHER_ROUNDING ? ' is-on' : ''}`}>
                    <input
                        type="radio"
                        name="price-rounding"
                        value={OTHER_ROUNDING}
                        checked={draft.choice === OTHER_ROUNDING}
                        onChange={() => onPatch({ choice: OTHER_ROUNDING })}
                    />
                    {t('Other')}
                </label>
                {draft.choice === OTHER_ROUNDING && (
                    <input
                        type="text"
                        inputMode="decimal"
                        className="input pr-store-other"
                        aria-label={t('Other rounding: an ending under 1, or a step of 1 or more')}
                        placeholder={t('0.49 or 10')}
                        value={draft.other}
                        onChange={event => onPatch({ other: event.currentTarget.value })}
                    />
                )}
            </div>
            <p className="ob-field__hint">{t('.99, .95 and .90 round a price up to that ending; .00 rounds to the nearest dollar.')}</p>
        </fieldset>
    );
}
