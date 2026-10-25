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
import { CategoriesStep } from './categories-step';
import { DistributorsStep } from './distributors-step';
import { DoneStep } from './done-step';
import { ExclusionsStep } from './exclusions-step';
import type { SavedMarkup } from './markup-model';
import { MarkupStep } from './markup-step';
import type { RailStop, StepId, StepNumber, StopId } from './onboarding-model';
import { Rail } from './rail-view';
import { WelcomeStep } from './welcome-step';
import { t } from '../../i18n/index';

type OnboardingViewProps = {
    shown: StepId;
    rail: RailStop[];
    categoriesData: CategoryMappingsResponse | undefined;
    markup: SavedMarkup | null;
    isFinishing: boolean;
    onFinish: () => Promise<void>;
    onLeaveWelcome: () => void;
    onBack: (id: StopId) => void;
    onNext: (id: StopId) => void;
    numberOf: (id: StopId) => StepNumber;
    onPickDistributors: () => void;
    onMarkupSaved: (saved: SavedMarkup) => void;
};

/**
 * The flow as a full-page modal: the rail and the step shown.
 *
 * @param props Where the merchant is, the rail, what each step needs, and how the steps move.
 * @returns The modal.
 */
export function OnboardingView({
    shown,
    rail,
    categoriesData,
    markup,
    isFinishing,
    onFinish,
    onLeaveWelcome,
    onBack,
    onNext,
    numberOf,
    onPickDistributors,
    onMarkupSaved,
}: OnboardingViewProps) {
    return (
        <section className="ob-page" aria-label={t('Set up your store')}>
            <div className="content-wrapper ob">
                <div className="ob-top">
                    <Rail stops={rail} />
                </div>

                {shown === 'welcome' && <WelcomeStep onNext={onLeaveWelcome} />}
                {shown === 'distributors' && (
                    <DistributorsStep
                        step={numberOf('distributors')}
                        onBack={() => onBack('distributors')}
                        onNext={() => onNext('distributors')}
                    />
                )}
                {shown === 'markup' && (
                    <MarkupStep
                        step={numberOf('markup')}
                        saved={markup}
                        onBack={() => onBack('markup')}
                        onSaved={onMarkupSaved}
                    />
                )}
                {shown === 'exclusions' && (
                    <ExclusionsStep
                        step={numberOf('exclusions')}
                        onBack={() => onBack('exclusions')}
                        onNext={() => onNext('exclusions')}
                    />
                )}
                {shown === 'categories' && !categoriesData && <section className="ob-card" aria-busy="true" />}
                {shown === 'categories' && categoriesData && (
                    <CategoriesStep
                        data={categoriesData}
                        step={numberOf('categories')}
                        onBack={() => onBack('categories')}
                        onNext={() => onNext('categories')}
                    />
                )}
                {shown === 'done' && (
                    <DoneStep
                        onFinish={() => void onFinish()}
                        onPickDistributors={onPickDistributors}
                        isBusy={isFinishing}
                    />
                )}
            </div>
        </section>
    );
}
