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

import { useConfirm } from '../../shared/confirm-dialog';
import { useUnsavedChanges } from '../../shared/use-unsaved-changes';
import { useDeleteSettingMutation, useGetSettingsQuery, useUpsertSettingMutation } from '../settings/api';
import { useGetPricingRulesQuery } from './api';
import { failureMessage } from './request-failure';
import {
    draftProblem,
    followServer,
    hasUnsavedPricing,
    roundingOf,
    ruleForEveryProduct,
    storedPricingOf,
    storePricingFacts,
    walkExamplePrice,
    type StoredPricing,
    type StorePricingDraft,
} from './store-pricing-model';
import { t } from '../../i18n/index';

/** The three settings as a save wrote them. */
type SavedPricing = Pick<StoredPricing, 'margin' | 'rounding' | 'floor'>;

/**
 * The store-wide pricing card: the three settings as stored and in words, whether its modal is open, the merchant's draft of
 * them, and the save. Leaving the page asks first while the draft differs from what is saved.
 *
 * @returns The draft, the margin box's ref, the Change button's and the modal body's refs, what the server holds, the example
 * walk, a rule that leaves the margin unused, and the handlers.
 */
export function useStorePricing() {
    const { currentData } = useGetSettingsQuery();
    const rules = useGetPricingRulesQuery();
    const [upsertSetting] = useUpsertSettingMutation();
    const [deleteSetting] = useDeleteSettingMutation();
    const [isSaving, setIsSaving] = useState(false);
    // The modal with the fields, opened by Change.
    const [isOpen, setIsOpen] = useState(false);
    const confirm = useConfirm();
    const changeButton = useRef<HTMLButtonElement>(null);
    const dialogBody = useRef<HTMLDivElement>(null);
    const shouldRefocus = useRef(false);

    const stored = useMemo<StoredPricing>(() => storedPricingOf(currentData?.settings), [currentData?.settings]);

    const [draft, setDraft] = useState<StorePricingDraft>({ margin: '', choice: '', other: '', floor: true });
    // Read when Save is pressed: a number box reports text it cannot read as "", and fires no change when that stays "".
    const marginInput = useRef<HTMLInputElement>(null);
    const synced = useRef<StoredPricing | null>(null);
    // What the last save wrote, until the settings read again after it arrive: a move in between is not asked about.
    const [justSaved, setJustSaved] = useState<SavedPricing | null>(null);

    useEffect(() => {
        const was = synced.current;
        synced.current = stored;

        setDraft(current => followServer(current, was, stored));
        setJustSaved(null);
    }, [stored]);

    // The modal opens on its first control, and Change has the focus again once it closes.
    useEffect(() => {
        if (isOpen) {
            dialogBody.current?.querySelector<HTMLElement>('button, input')?.focus();
            return;
        }

        if (shouldRefocus.current) {
            shouldRefocus.current = false;
            changeButton.current?.focus();
        }
    }, [isOpen]);

    const rounding = roundingOf(draft);

    const hasUnsavedChanges = hasUnsavedPricing(draft, justSaved ?? stored);

    useUnsavedChanges(hasUnsavedChanges);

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

        if (nextMargin !== stored.margin) {
            await writeOrClear('default_margin', nextMargin);
        }

        if (rounding !== stored.rounding) {
            await writeOrClear('price_rounding', rounding);
        }

        if (draft.floor !== stored.floor) {
            await upsertSetting({ key: 'enforce_map_floor', value: draft.floor }).unwrap();
        }

        return { margin: nextMargin, rounding, floor: draft.floor };
    };

    /**
     * Closes the modal.
     */
    const closeModal = () => {
        shouldRefocus.current = true;
        setIsOpen(false);
    };

    /**
     * Closes the modal from Cancel, its cross or Escape: with changes not saved, asks first, and leaving drops them.
     *
     * @returns Once closed, or once the merchant chose to stay.
     */
    const close = async () => {
        if (hasUnsavedChanges) {
            const isLeaving = await confirm({
                title: t('Leave without saving?'),
                body: t('Your changes to store-wide pricing will be lost.'),
                confirmLabel: t('Leave'),
                cancelLabel: t('Stay'),
                destructive: true,
                tone: 'warn',
            });

            if (!isLeaving) return;

            setDraft(current => followServer(current, null, stored));
        }

        closeModal();
    };

    /**
     * Checks the draft, saves it, and closes the modal once it is saved; a refusal or a failure keeps it open with a toast.
     *
     * @returns Once the save has finished or been refused.
     */
    const save = async () => {
        const problem = draftProblem(draft, marginInput.current?.validity.badInput === true);

        if (problem !== null) {
            toast.error(problem);
            return;
        }

        setIsSaving(true);

        try {
            setJustSaved(await persistChanges());
            toast.success(t('Store-wide pricing saved.'));
            closeModal();
        } catch (caught) {
            toast.error(failureMessage(caught, 'Save failed'));
        } finally {
            setIsSaving(false);
        }
    };

    return {
        draft,
        marginInput,
        stored,
        facts: storePricingFacts(stored),
        hasUnsavedChanges,
        isOpen,
        changeButton,
        dialogBody,
        open: () => setIsOpen(true),
        close,
        isSaving,
        example: walkExamplePrice(draft.margin, rounding, draft.floor),
        everyProductRule: ruleForEveryProduct(rules.currentData?.rules),
        patchDraft: (patch: Partial<StorePricingDraft>) => setDraft(current => ({ ...current, ...patch })),
        save,
    };
}
