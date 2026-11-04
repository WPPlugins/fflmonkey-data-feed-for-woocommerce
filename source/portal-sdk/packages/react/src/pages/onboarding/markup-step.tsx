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

import type { SavedMarkup } from './markup-model';
import { MarkupStepView } from './markup-step-view';
import type { StepNumber } from './onboarding-model';
import { useMarkupStep } from './use-markup-step';

type MarkupStepProps = {
    step: StepNumber;
    saved: SavedMarkup | null;
    onBack: () => void;
    onSaved: (saved: SavedMarkup) => void;
};

/**
 * What the store adds on top of cost, saved as its default margin with the price ending; it cannot be skipped.
 *
 * @param props The step number, what this flow saved before, and what Back and a save do.
 * @returns The step card.
 */
export function MarkupStep({ step, saved, onBack, onSaved }: MarkupStepProps) {
    const markup = useMarkupStep(saved, onSaved);

    return (
        <MarkupStepView
            step={step}
            percent={markup.percent}
            ending={markup.ending}
            isValid={markup.isValid}
            problem={markup.problem}
            isCustom={markup.isCustom}
            isBusy={markup.isBusy}
            isLoadingSettings={markup.isLoadingSettings}
            sample={markup.sample}
            onPercentChange={markup.setPercent}
            onEndingChange={markup.setEnding}
            onSave={markup.save}
            onBack={onBack}
        />
    );
}
