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

import { useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';

import { useGetSettingsQuery, useUpsertSettingMutation } from '../settings/api';
import {
    DEFAULT_ENDING,
    DEFAULT_PERCENT,
    isPreset,
    isValidPercent,
    markupSaveFailure,
    percentProblem,
    markupWrites,
    samplePrice,
    storedMarkupOf,
    type Ending,
    type SavedMarkup,
} from './markup-model';

/**
 * The markup step: the percentage and the ending, the worked example, and the save as the default margin and the price ending.
 *
 * Until the merchant changes a field, it shows what the store stores, and a save leaves that field as it is; with the store's
 * settings unread, a save writes nothing.
 *
 * @param saved What the merchant chose and saved earlier in this flow, so Back shows it; null after a reload.
 * @param onSaved What a saved markup leads to.
 * @returns The fields, the example, what is in flight, and the handlers.
 */
export function useMarkupStep(saved: SavedMarkup | null, onSaved: (saved: SavedMarkup) => void) {
    const settings = useGetSettingsQuery();
    const [upsertSetting, settingState] = useUpsertSettingMutation();
    const [typedPercent, setPercent] = useState<string | null>(saved?.percent ?? null);
    const [chosenEnding, setEnding] = useState<Ending | null>(saved?.ending ?? null);
    const stored = storedMarkupOf(settings.currentData?.settings);
    const percent = typedPercent ?? stored.percent ?? DEFAULT_PERCENT;
    const ending = chosenEnding ?? (stored.rounding === null ? DEFAULT_ENDING : stored.ending);

    const value = Number.parseFloat(percent);
    const isValid = isValidPercent(value);

    const save = async () => {
        if (!isValid) return;

        if (settings.currentData === undefined) {
            toast.error(t('Could not read your current markup. Try again in a moment.'));
            void settings.refetch();
            return;
        }

        const chosen = { percent: typedPercent, ending: chosenEnding };

        try {
            for (const write of markupWrites(chosen, stored, value)) {
                await upsertSetting(write).unwrap();
            }
            onSaved(chosen);
        } catch (refusal) {
            toast.error(markupSaveFailure(refusal));
        }
    };

    return {
        percent,
        ending,
        setPercent,
        setEnding,
        isValid,
        problem: percentProblem(percent),
        isCustom: !isPreset(percent),
        isBusy: settingState.isLoading,
        isLoadingSettings: settings.isLoading,
        sample: isValid ? samplePrice(value, ending ?? stored.rounding) : null,
        save,
    };
}
