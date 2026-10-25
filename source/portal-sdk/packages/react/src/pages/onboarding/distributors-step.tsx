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

import { DistributorsStepView } from './distributors-step-view';
import type { StepNumber } from './onboarding-model';
import { useDistributorsStep } from './use-distributors-step';

type DistributorsStepProps = { step: StepNumber; onBack: () => void; onNext: () => void };

/**
 * The distributors step: the real picker, so there is one implementation of who the store buys from.
 *
 * @param props The step number, and what Back and Next do.
 * @returns The step card.
 */
export function DistributorsStep({ step, onBack, onNext }: DistributorsStepProps) {
    const distributors = useDistributorsStep();

    return <DistributorsStepView step={step} selectedCount={distributors.selectedCount} onBack={onBack} onNext={onNext} />;
}
