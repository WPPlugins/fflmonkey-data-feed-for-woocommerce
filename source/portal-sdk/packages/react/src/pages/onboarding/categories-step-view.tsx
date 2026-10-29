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

import { CategorySetupBody } from '../category-setup/category-setup-body';
import type { CategorySetup } from '../category-setup/use-category-setup';
import type { StepNumber } from './onboarding-model';
import { SavingCoverView } from './saving-cover-view';
import type { SavingShelf } from './saving-shelf-model';
import { StepFooter, StepHead } from './step-frame-view';

type CategoriesStepViewProps = {
    step: StepNumber;
    setup: CategorySetup;
    platform: string;
    shelf: SavingShelf;
    onBack: () => void;
};

/**
 * The categories step's markup: the stage's heading, the setup, the footer with its one primary button, and the cover over the
 * setup while the categories save.
 *
 * @param props The step number, the setup, the platform's name, the departments the cover shows, and what Back does.
 * @returns The step card.
 */
export function CategoriesStepView({ step, setup, platform, shelf, onBack }: CategoriesStepViewProps) {
    return (
        <section className="ob-card">
            <StepHead step={step} title={setup.head.title} text={setup.head.text} />

            <CategorySetupBody setup={setup} platform={platform} />

            <StepFooter onBack={onBack} hint={null} skip={null}>
                <button type="button" className="button button-primary" onClick={setup.primary} disabled={!setup.canPrimary}>
                    {setup.primaryLabel} <span aria-hidden="true">→</span>
                </button>
            </StepFooter>

            {setup.isSaving && <SavingCoverView shelf={shelf} />}
        </section>
    );
}
