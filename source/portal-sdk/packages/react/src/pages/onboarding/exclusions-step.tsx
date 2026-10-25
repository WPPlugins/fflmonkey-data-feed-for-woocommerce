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

import { ExclusionsStepView } from './exclusions-step-view';
import type { StepNumber } from './onboarding-model';
import { useExclusionsStep } from './use-exclusions-step';

type ExclusionsStepProps = { step: StepNumber; onBack: () => void; onNext: () => void };

/**
 * What the store sells: the department switches, saved as the merchant moves on.
 *
 * @param props The step number, and what Back and Next do.
 * @returns The step card.
 */
export function ExclusionsStep({ step, onBack, onNext }: ExclusionsStepProps) {
    const exclusions = useExclusionsStep(onNext);

    return <ExclusionsStepView step={step} switches={exclusions.switches} onBack={onBack} onSave={exclusions.saveAndContinue} />;
}
