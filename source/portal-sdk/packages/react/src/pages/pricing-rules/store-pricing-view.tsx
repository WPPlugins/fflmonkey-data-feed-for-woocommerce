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
import { Link } from 'react-router-dom';

import type { PricingRule } from './api';
import { StorePricingExample } from './store-pricing-example';
import { MapFloorField, MarginField, RoundingField } from './store-pricing-fields-view';
import type { PricingChoice, StorePricingDraft } from './store-pricing-model';
import type { PricePreview } from './store-pricing-preview';
import { t, tNodes } from '../../i18n/index';

type StorePricingBodyProps = {
    draft: StorePricingDraft;
    marginChoices: PricingChoice[];
    /** The choice the markup picker shows: a preset's value, or Other. */
    marginChoice: string;
    roundingChoices: PricingChoice[];
    marginInput: Ref<HTMLInputElement>;
    saveButton: Ref<HTMLButtonElement>;
    /** The store never chose a MAP floor, and the draft still shows the default. */
    isFloorDefault: boolean;
    /** The draft differs from what is saved, so there is something to save. */
    hasUnsavedChanges: boolean;
    isSaving: boolean;
    preview: PricePreview;
    everyProductRule: PricingRule | null;
    onChooseMargin: (choice: string) => void;
    onTypeMargin: (margin: string) => void;
    onChooseRounding: (choice: string) => void;
    onTypeOtherRounding: (other: string) => void;
    onToggleFloor: () => void;
    onSave: () => void;
};

type StorePricingViewProps = StorePricingBodyProps & {
    /** The settings have been read, so the fields say what the store holds. */
    isLoaded: boolean;
    hasFailedToLoad: boolean;
    boxTitle: Ref<HTMLHeadingElement>;
};

/**
 * The Your markup box beside the rules. Its fields wait for the settings, so they never show a store as having no markup.
 *
 * @param props Whether the settings have been read, the box title's ref, and what the fields need.
 * @returns The box.
 */
export function StorePricingView({ isLoaded, hasFailedToLoad, boxTitle, ...body }: StorePricingViewProps) {
    return (
        <aside className="pr-store" aria-labelledby="pr-store-title">
            <h4 id="pr-store-title" ref={boxTitle} tabIndex={-1}>{t('Your markup')}</h4>
            {isLoaded ? (
                <StorePricingBody {...body} />
            ) : (
                <p className="pr-note">{hasFailedToLoad ? t('Your markup could not be loaded. Reload the page to try again.') : t('Loading your markup…')}</p>
            )}
        </aside>
    );
}

/**
 * The box's fields: the markup and price ending pickers, the MAP floor switch, the preview and Save.
 *
 * @param props The draft, the pickers' choices, whether the draft differs from what is saved, the preview, a rule that leaves the margin unused, the
 * refs, and the handlers.
 * @returns The fields.
 */
function StorePricingBody({
    draft,
    marginChoices,
    marginChoice,
    roundingChoices,
    marginInput,
    saveButton,
    isFloorDefault,
    hasUnsavedChanges,
    isSaving,
    preview,
    everyProductRule,
    onChooseMargin,
    onTypeMargin,
    onChooseRounding,
    onTypeOtherRounding,
    onToggleFloor,
    onSave,
}: StorePricingBodyProps) {
    return (
        <div className="pr-store-body">
            <div>
                <MarginField
                    margin={draft.margin}
                    choices={marginChoices}
                    chosen={marginChoice}
                    marginInput={marginInput}
                    onChoose={onChooseMargin}
                    onType={onTypeMargin}
                />
                {draft.margin.trim() === '' && (
                    <p className="pr-note is-warning">
                        {t('With no markup, products no rule names are published at your wholesale cost.')}
                    </p>
                )}
                {everyProductRule && <EveryProductRuleNote rule={everyProductRule} />}
            </div>

            <RoundingField
                choices={roundingChoices}
                chosen={draft.choice}
                other={draft.other}
                onChoose={onChooseRounding}
                onType={onTypeOtherRounding}
            />

            <MapFloorField isOn={draft.floor} isDefault={isFloorDefault} onToggle={onToggleFloor} />

            <StorePricingExample preview={preview} />

            <div>
                <button ref={saveButton} type="button" className="button button-primary" onClick={onSave} disabled={!hasUnsavedChanges || isSaving}>
                    {isSaving ? t('Saving…') : t('Save')}
                </button>
            </div>
        </div>
    );
}

/**
 * Says a rule applies to every product, so the margin is not used.
 *
 * @param props The rule.
 * @returns The note, linking to the rule.
 */
function EveryProductRuleNote({ rule }: { rule: PricingRule }) {
    return (
        <p className="pr-note is-warning" role="note">
            {tNodes("A rule applies to every product, so this markup isn't used: {rule}.", {
                rule: <Link to={`/data-feed/pricing-rules/${rule.id}`}>{rule.name}</Link>,
            })}
        </p>
    );
}
