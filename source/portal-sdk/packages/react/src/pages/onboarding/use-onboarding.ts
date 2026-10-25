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

import { useGetCategoryMappingsQuery } from '../category-mappings/api';
import { useCompleteOnboardingMutation } from '../license/api';
import type { SavedMarkup } from './markup-model';
import { railStops, STOPS, stepAfter, stepBefore, stepNumber, type StepId, type StopId } from './onboarding-model';
import { t } from '../../i18n/index';

/**
 * The flow: which step is shown, the stops on the rail, and how the steps move and finish.
 *
 * @returns What the flow's view renders and calls.
 */
export function useOnboarding() {
    const [step, setStep] = useState<StepId>('welcome');
    const [markup, setMarkup] = useState<SavedMarkup | null>(null);
    const categories = useGetCategoryMappingsQuery();
    const finishing = useFinishOnboarding();

    const shown: StepId = step === 'categories' && categories.isError ? stepAfter(STOPS, 'categories') : step;

    return {
        shown,
        rail: railStops(STOPS, shown),
        categoriesData: categories.currentData,
        markup,
        isFinishing: finishing.isFinishing,
        finish: finishing.finish,
        leaveWelcome: () => setStep(STOPS[0]),
        goBack: (id: StopId) => setStep(stepBefore(STOPS, id)),
        goNext: (id: StopId) => setStep(stepAfter(STOPS, id)),
        numberOf: (id: StopId) => stepNumber(STOPS, id),
        pickDistributors: () => setStep('distributors'),
        saveMarkup: (saved: SavedMarkup) => {
            setMarkup(saved);
            setStep(stepAfter(STOPS, 'markup'));
        },
    };
}

/**
 * Finishing or skipping the flow, recorded on the server.
 *
 * @returns The finish, and whether it is out.
 */
function useFinishOnboarding() {
    const [complete, completeState] = useCompleteOnboardingMutation();

    const finish = async () => {
        try {
            await complete().unwrap();
        } catch {
            toast.error(t('Could not save that, please try again'));
        }
    };

    return { finish, isFinishing: completeState.isLoading };
}
