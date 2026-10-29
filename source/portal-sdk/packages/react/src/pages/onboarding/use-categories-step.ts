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

import { useHost } from '../../host/context';
import type { CategoryMappingsResponse } from '../category-mappings/api';
import { platformLabel } from '../category-mappings/model';
import { useCategorySetup } from '../category-setup/use-category-setup';
import { savingShelf } from './saving-shelf-model';

/**
 * The categories step: the setup, with Back stepping from a fresh proposal to its answers before it leaves the step.
 * Left without `useUnsavedChanges` on purpose: the steps are state on one address, so a router guard cannot see a move between them.
 *
 * @param data Our categories and the store's.
 * @param onBack Leaves for the step before.
 * @param onNext What a saved setup leads to.
 * @returns The setup, the platform's name, Back, and the departments the saving cover shows.
 */
export function useCategoriesStep(data: CategoryMappingsResponse, onBack: () => void, onNext: () => void) {
    const host = useHost();
    const setup = useCategorySetup(data, 'onboarding', onNext);

    const back = () => {
        if (setup.stage === 'generating') return;
        if (setup.stage === 'proposal' && setup.isFresh) {
            setup.changeAnswers();
            return;
        }

        onBack();
    };

    return { setup, platform: platformLabel(host.platform), back, shelf: savingShelf(setup.sold) };
}
