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

import { ChoicesForm } from './choices-form';
import { ConnectionHeadingView } from './connection-heading-view';
import type { FastBoundCheck } from './fastbound';
import type { FastBoundChoices } from './fastbound-model';
import { t } from '../../i18n/index';

type FastBoundChoicesViewProps = {
    found: FastBoundCheck;
    syncEveryMinutes: number;
    formError: string | null;
    isSaving: boolean;
    onSubmit: (choices: FastBoundChoices) => void | Promise<void>;
    onBack: () => void;
};

/**
 * Step 2 of connecting: Choose what to list, what FastBound does, and the choices.
 *
 * @param props What the check found, how often the backend reads FastBound, the save's state and the handlers.
 * @returns The step.
 */
export function FastBoundChoicesView({ found, syncEveryMinutes, formError, isSaving, onSubmit, onBack }: FastBoundChoicesViewProps) {
    return (
        <>
            <ConnectionHeadingView title={t('Choose what to list')} syncEveryMinutes={syncEveryMinutes} />
            <ChoicesForm found={found} syncEveryMinutes={syncEveryMinutes} isSaving={isSaving} error={formError} onSubmit={onSubmit} onBack={onBack} />
        </>
    );
}
