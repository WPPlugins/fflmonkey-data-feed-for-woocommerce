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

import { DepartmentsView } from '../restrictions/departments/departments-view';
import type { DepartmentSwitches } from '../restrictions/departments/use-departments';
import type { StepNumber } from './onboarding-model';
import { StepFooter, StepHead } from './step-frame-view';
import { t } from '../../i18n/index';

type ExclusionsStepViewProps = {
    step: StepNumber;
    switches: DepartmentSwitches;
    onBack: () => void;
    onSave: () => Promise<void>;
};

/**
 * The exclusions step's markup: the department switches and the footer.
 *
 * @param props The step number, the switches, and what Back and Save do.
 * @returns The step card.
 */
export function ExclusionsStepView({ step, switches, onBack, onSave }: ExclusionsStepViewProps) {
    return (
        <section className="ob-card">
            <StepHead
                step={step}
                title={t('What do you sell?')}
                text={t('Everything is on. Turn off the departments your store never sells, or open one to turn off some kinds. Those products stay out of your store. The counts are everything your distributors carry, in stock or not.')}
            />

            <DepartmentsView switches={switches} />

            <StepFooter onBack={onBack} hint={null} skip={null}>
                <button type="button" className="button button-primary" onClick={() => void onSave()} disabled={switches.isSaving}>
                    {switches.isSaving ? t('Saving…') : t('Save and continue')} <span aria-hidden="true">→</span>
                </button>
            </StepFooter>
        </section>
    );
}
