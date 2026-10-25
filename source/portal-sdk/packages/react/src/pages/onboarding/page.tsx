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

import { OnboardingView } from './onboarding-view';
import { useOnboarding } from './use-onboarding';

/**
 * The guided setup after a first payment: distributors, markup, what the store sells, categories, then the import.
 *
 * @returns The flow as a full-page modal.
 */
export function Onboarding() {
    const flow = useOnboarding();

    return (
        <OnboardingView
            shown={flow.shown}
            rail={flow.rail}
            categoriesData={flow.categoriesData}
            markup={flow.markup}
            isFinishing={flow.isFinishing}
            onFinish={flow.finish}
            onLeaveWelcome={flow.leaveWelcome}
            onBack={flow.goBack}
            onNext={flow.goNext}
            numberOf={flow.numberOf}
            onPickDistributors={flow.pickDistributors}
            onMarkupSaved={flow.saveMarkup}
        />
    );
}
