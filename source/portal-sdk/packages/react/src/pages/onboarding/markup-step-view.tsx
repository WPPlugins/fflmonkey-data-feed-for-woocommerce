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

import { ENDINGS, PRESETS, SAMPLE, usd, type Ending } from './markup-model';
import type { StepNumber } from './onboarding-model';
import { StepFooter, StepHead } from './step-frame-view';
import { t } from '../../i18n/index';

type MarkupStepViewProps = {
    step: StepNumber;
    percent: string;
    ending: Ending | null;
    isValid: boolean;
    problem: string | null;
    isCustom: boolean;
    isBusy: boolean;
    isLoadingSettings: boolean;
    sample: number | null;
    onPercentChange: (percent: string) => void;
    onEndingChange: (ending: Ending) => void;
    onSave: () => Promise<void>;
    onBack: () => void;
};

/**
 * The markup step's markup: the presets and the custom field, the endings, the worked example, and the footer.
 *
 * @param props The step number, the fields, the example, what is in flight, and the handlers.
 * @returns The step card.
 */
export function MarkupStepView({
    step,
    percent,
    ending,
    isValid,
    problem,
    isCustom,
    isBusy,
    isLoadingSettings,
    sample,
    onPercentChange,
    onEndingChange,
    onSave,
    onBack,
}: MarkupStepViewProps) {
    return (
        <section className="ob-card">
            <StepHead
                step={step}
                title={t('Set your markup')}
                text={t('How much do you add on top of what the distributor charges you? This becomes your markup. You can add finer rules later, per category, brand or distributor.')}
            />

            <fieldset className="ob-field">
                <legend className="ob-field__label">{t('Markup on your cost')}</legend>
                <div className="ob-presets">
                    {PRESETS.map(preset => (
                        <button
                            key={preset}
                            type="button"
                            className={`ob-preset${String(preset) === percent ? ' is-on' : ''}`}
                            aria-pressed={String(preset) === percent}
                            onClick={() => onPercentChange(String(preset))}
                        >
                            {preset}%
                        </button>
                    ))}
                    <label className={`ob-custom${isCustom ? ' is-on' : ''}`}>
                        <span className="ob-custom__label">{t('Other')}</span>
                        <input
                            type="number"
                            min={0}
                            max={999}
                            step="0.5"
                            inputMode="decimal"
                            value={percent}
                            onChange={event => onPercentChange(event.target.value)}
                            aria-label={t('Markup percentage')}
                        />
                        <span className="ob-custom__unit" aria-hidden="true">%</span>
                    </label>
                </div>
                {problem !== null && <p className="ob-field__error" role="alert">{problem}</p>}
            </fieldset>

            <fieldset className="ob-field">
                <legend className="ob-field__label">{t('Price ending')}</legend>
                <div className="ob-presets">
                    {ENDINGS.map(option => (
                        <label key={option.value} className={`ob-preset ob-ending${ending === option.value ? ' is-on' : ''}`}>
                            <input
                                type="radio"
                                name="ob-ending"
                                value={option.value}
                                checked={ending === option.value}
                                onChange={() => onEndingChange(option.value)}
                            />
                            {option.label}
                        </label>
                    ))}
                </div>
                <p className="ob-field__hint">
                    {t(".99, .95 and .90 round a price up to that ending; .00 rounds to the nearest dollar. A price raised to a distributor's MAP sells at exactly MAP. You can change this on Pricing rules.")}
                </p>
            </fieldset>

            {sample !== null && (
                <div className="ob-sample" aria-live="polite">
                    <img className="ob-sample__image" src={SAMPLE.imageUrl} alt="" width={84} height={84} />
                    <div className="ob-sample__body">
                        <span className="ob-sample__name">{t('For example, a {product}', { product: SAMPLE.name })}</span>
                        <span className="ob-sample__figures">
                            <span>
                                {t('You pay')} <b>{usd(SAMPLE.cost)}</b>
                            </span>
                            <span aria-hidden="true">→</span>
                            <span>
                                {t('Your store sells it for')} <b className="ob-sample__price">{usd(sample)}</b>
                            </span>
                        </span>
                    </div>
                </div>
            )}

            <StepFooter onBack={onBack} hint={null} skip={null}>
                <button
                    type="button"
                    className="button button-primary"
                    onClick={() => void onSave()}
                    disabled={!isValid || isBusy || isLoadingSettings}
                >
                    {isBusy ? t('Saving…') : t('Save and continue')} <span aria-hidden="true">→</span>
                </button>
            </StepFooter>
        </section>
    );
}
