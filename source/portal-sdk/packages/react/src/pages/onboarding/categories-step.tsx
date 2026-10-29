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

import type { CategoryMappingsResponse } from '../category-mappings/api';
import { CategoriesStepView } from './categories-step-view';
import type { StepNumber } from './onboarding-model';
import { useCategoriesStep } from './use-categories-step';

type CategoriesStepProps = {
    data: CategoryMappingsResponse;
    step: StepNumber;
    onBack: () => void;
    onNext: () => void;
};

/**
 * How the store's categories are set up, asked just before the import: a short form, then the proposal to change and save.
 *
 * @param props The store's categories and ours, the step number, and what Back and Next do.
 * @returns The step card.
 */
export function CategoriesStep({ data, step, onBack, onNext }: CategoriesStepProps) {
    const categories = useCategoriesStep(data, onBack, onNext);

    return (
        <CategoriesStepView
            step={step}
            setup={categories.setup}
            platform={categories.platform}
            shelf={categories.shelf}
            onBack={categories.back}
        />
    );
}
