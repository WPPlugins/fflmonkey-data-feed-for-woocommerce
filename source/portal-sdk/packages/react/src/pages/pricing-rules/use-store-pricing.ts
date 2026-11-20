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

import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useUnsavedChanges } from '../../shared/use-unsaved-changes';
import { useDeleteSettingMutation, useGetSettingsQuery, useUpsertSettingMutation } from '../settings/api';
import { useGetPricingRulesQuery } from './api';
import { failureMessage } from './request-failure';
import {
    draftProblem,
    followServer,
    hasUnsavedPricing,
    marginChoices,
    OTHER_MARGIN,
    roundingChoices,
    roundingOf,
    ruleForEveryProduct,
    shownMarginChoice,
    storedPricingOf,
    withRoundingChoice,
    type StoredPricing,
    type StorePricingDraft,
} from './store-pricing-model';
import { pricePreview } from './store-pricing-preview';
import { t } from '../../i18n/index';

/** The three settings as a save wrote them. */
type SavedPricing = Pick<StoredPricing, 'margin' | 'rounding' | 'floor'>;

/**
 * The Your markup box: the merchant's draft of the three settings, and the save. Leaving the page asks first while the draft
 * differs from what is saved.
 *
 * @returns The draft, the pickers' choices, the margin box's ref, the preview, a rule that leaves the margin unused, and the handlers.
 */
export function useStorePricing() {
    const { currentData, isError } = useGetSettingsQuery();
    const rules = useGetPricingRulesQuery();
    const [upsertSetting] = useUpsertSettingMutation();
    const [deleteSetting] = useDeleteSettingMutation();
    const [isSaving, setIsSaving] = useState(false);

    const stored = useMemo<StoredPricing>(() => storedPricingOf(currentData?.settings), [currentData?.settings]);

    const [draft, setDraft] = useState<StorePricingDraft>({ margin: '', choice: '', other: '', floor: true });
    // Whether the markup picker shows Other: shown, never saved.
    const [isMarginOtherPicked, setIsMarginOtherPicked] = useState(false);
    // Read when Save is pressed: a number box reports text it cannot read as "", and fires no change when that stays "".
    const marginInput = useRef<HTMLInputElement>(null);
    const saveButton = useRef<HTMLButtonElement>(null);
    const boxTitle = useRef<HTMLHeadingElement>(null);
    const synced = useRef<StoredPricing | null>(null);
    // What the last save wrote, until the settings read again after it arrive: a move in between is not asked about.
    const [justSaved, setJustSaved] = useState<SavedPricing | null>(null);

    useEffect(() => {
        const was = synced.current;
        synced.current = stored;

        setDraft(current => followServer(current, was, stored));
        setJustSaved(null);
    }, [stored]);

    const rounding = roundingOf(draft);

    const saved = justSaved ?? stored;
    const hasUnsavedChanges = hasUnsavedPricing(draft, saved);

    useUnsavedChanges(hasUnsavedChanges);

    /**
     * Changes some of the draft's fields.
     *
     * @param patch The fields to change.
     */
    const patchDraft = (patch: Partial<StorePricingDraft>) => setDraft(current => ({ ...current, ...patch }));

    /**
     * Takes a choice from the Markup on your cost picker: a preset sets the margin, Other opens its box on the margin there is.
     *
     * @param choice The preset's value, or Other.
     */
    const chooseMargin = (choice: string) => {
        setIsMarginOtherPicked(choice === OTHER_MARGIN);

        if (choice !== OTHER_MARGIN) patchDraft({ margin: choice });
    };

    /**
     * Takes what is typed in the Other box, which keeps Other chosen while it holds a preset's number.
     *
     * @param margin The margin as typed.
     */
    const typeMargin = (margin: string) => {
        setIsMarginOtherPicked(true);
        patchDraft({ margin });
    };

    /**
     * Writes a text setting, or deletes it when the value is empty, because unset is its default.
     *
     * @param key The setting's key.
     * @param value The value to store, empty to clear it.
     * @returns Once the server has answered.
     */
    const writeOrClear = async (key: string, value: string): Promise<void> => {
        if (value === '') {
            await deleteSetting({ key }).unwrap();
            return;
        }

        await upsertSetting({ key, value }).unwrap();
    };

    /**
     * Writes each setting the draft changed, one request each.
     *
     * @returns The three settings as written.
     */
    const persistChanges = async (): Promise<SavedPricing> => {
        const nextMargin = draft.margin.trim();

        if (nextMargin !== saved.margin) {
            await writeOrClear('default_margin', nextMargin);
        }

        if (rounding !== saved.rounding) {
            await writeOrClear('price_rounding', rounding);
        }

        if (draft.floor !== saved.floor) {
            await upsertSetting({ key: 'enforce_map_floor', value: draft.floor }).unwrap();
        }

        return { margin: nextMargin, rounding, floor: draft.floor };
    };

    /**
     * Checks the draft and saves it; a refusal or a failure keeps the draft, with a toast.
     *
     * @returns Once the save has finished or been refused.
     */
    const save = async () => {
        const problem = draftProblem(draft, marginInput.current?.validity.badInput === true);

        if (problem !== null) {
            toast.error(problem);
            return;
        }

        // Save turns itself off once saved, which would drop a keyboard user's focus out of the box.
        const hadFocus = saveButton.current?.matches(':focus') === true;

        setIsSaving(true);

        try {
            setJustSaved(await persistChanges());
            toast.success(t('Your markup saved.'));

            if (hadFocus) boxTitle.current?.focus();
        } catch (caught) {
            toast.error(failureMessage(caught, 'Save failed'));
        } finally {
            setIsSaving(false);
        }
    };

    return {
        isLoaded: currentData !== undefined,
        hasFailedToLoad: isError && currentData === undefined,
        draft,
        marginChoices: marginChoices(),
        marginChoice: shownMarginChoice(draft.margin, isMarginOtherPicked),
        roundingChoices: roundingChoices(),
        marginInput,
        saveButton,
        boxTitle,
        isFloorDefault: !stored.floorChosen && draft.floor === stored.floor,
        hasUnsavedChanges,
        isSaving,
        preview: pricePreview(draft),
        everyProductRule: ruleForEveryProduct(rules.currentData?.rules),
        chooseMargin,
        typeMargin,
        chooseRounding: (choice: string) => setDraft(current => withRoundingChoice(current, choice)),
        typeOtherRounding: (other: string) => patchDraft({ other }),
        toggleFloor: () => setDraft(current => ({ ...current, floor: !current.floor })),
        save,
    };
}
