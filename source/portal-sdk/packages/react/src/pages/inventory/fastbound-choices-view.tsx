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

import { ModalShell } from '../../shared/modal-shell';
import { ChoicesForm } from './choices-form';
import type { FastBoundCheck, FastBoundConnection } from './fastbound';
import type { FastBoundChoices } from './fastbound-model';
import { t } from '../../i18n/index';

type FastBoundChoicesViewProps = {
    editing: FastBoundConnection | undefined;
    found: FastBoundCheck;
    syncEveryMinutes: number;
    formId: string;
    formError: string | null;
    isSaving: boolean;
    onSubmit: (choices: FastBoundChoices) => void | Promise<void>;
    onBack: () => void;
    onClose: () => void;
};

/**
 * The dialog's choices face, step 2 of connecting or editing: Choose what to list, with Connect (Save, when editing)
 * and Back. Connect is keyed apart from step 1's Continue, so a second click on that one cannot land on it.
 *
 * @param props The connection being edited, what the check found, the save's state and the handlers.
 * @returns The dialog with the choices and its footer buttons.
 */
export function FastBoundChoicesView({
    editing,
    found,
    syncEveryMinutes,
    formId,
    formError,
    isSaving,
    onSubmit,
    onBack,
    onClose,
}: FastBoundChoicesViewProps) {
    return (
        <ModalShell
            title={t('Choose what to list')}
            onClose={onClose}
            width={520}
            footer={
                <>
                    <button key="connect" type="submit" form={formId} className="button button-primary" disabled={isSaving}>
                        {editing ? (isSaving ? t('Saving…') : t('Save')) : isSaving ? t('Connecting…') : t('Connect')}
                    </button>
                    <button type="button" className="button-secondary" onClick={onBack} disabled={isSaving}>
                        {t('Back')}
                    </button>
                </>
            }
        >
            <ChoicesForm
                id={formId}
                found={found}
                editing={editing}
                syncEveryMinutes={syncEveryMinutes}
                isSaving={isSaving}
                error={formError}
                onSubmit={onSubmit}
            />
        </ModalShell>
    );
}
