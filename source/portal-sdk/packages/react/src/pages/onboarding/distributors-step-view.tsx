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

import { DistributorsBoard } from '../distributors/page';
import type { StepNumber } from './onboarding-model';
import { StepFooter, StepHead } from './step-frame-view';
import { t } from '../../i18n/index';

type DistributorsStepViewProps = {
    step: StepNumber;
    selectedCount: number;
    onBack: () => void;
    onNext: () => void;
};

/**
 * The distributors step's markup: the board the Distributors tab renders, and the footer.
 *
 * @param props The step number, how many distributors are on, and what Back and Next do.
 * @returns The step card.
 */
export function DistributorsStepView({ step, selectedCount, onBack, onNext }: DistributorsStepViewProps) {
    return (
        <section className="ob-card">
            <StepHead
                step={step}
                title={t('Pick your distributors')}
                text={t('Turn on every distributor you buy from. We list their products in your store and always sell each one from whichever of them is cheapest. You can change this any time.')}
            />

            <DistributorsBoard shouldWarnWhenEmpty={false} />

            <StepFooter
                onBack={onBack}
                hint={selectedCount === 0 ? null : t('{count} selected', { count: selectedCount })}
                skip={null}
            >
                <button type="button" className="button button-primary" onClick={onNext}>
                    {t('Continue')} <span aria-hidden="true">→</span>
                </button>
            </StepFooter>
        </section>
    );
}
