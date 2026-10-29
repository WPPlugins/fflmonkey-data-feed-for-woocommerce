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

import type { Ref } from 'react';

import { t } from '../../i18n/index';
import type { useBackdropDismiss } from '../../lib/backdrop';

import { ChangeConnectionDoor } from './change-connection-door';
import type { LeaveProgress, OfferedOutcomes, UpdateLeaveProgress } from './change-connection-options';

type ChangeConnectionViewProps = {
    dialogRef: Ref<HTMLDialogElement>;
    backdropHandlers: ReturnType<typeof useBackdropDismiss>;
    isShown: boolean;
    offered: OfferedOutcomes;
    leaveProgress: LeaveProgress;
    onLeaveProgress: UpdateLeaveProgress;
    onOpen: () => void;
    onClose: () => void;
    onEscape: (event: { preventDefault: () => void }) => void;
};

/**
 * The door's row: the invitation, the button, and the dialog it opens.
 *
 * @param props The dialog ref and its backdrop handlers, whether the door shows, the offered outcomes, the leaving progress and the handlers.
 * @returns The row.
 */
export function ChangeConnectionView({
    dialogRef,
    backdropHandlers,
    isShown,
    offered,
    leaveProgress,
    onLeaveProgress,
    onOpen,
    onClose,
    onEscape,
}: ChangeConnectionViewProps) {
    return (
        <div className="account-row">
            <div>
                <p className="account-row__title">{t('Moving your site, taking a break, or leaving?')}</p>
                <p className="account-row__text">{t('One place for all of it. Nothing runs until you have seen what it does.')}</p>
            </div>
            <button type="button" className="button button-secondary" onClick={onOpen}>
                {t('Change connection…')}
            </button>

            <dialog
                ref={dialogRef}
                className="confirm-dialog sp-door-dialog"
                aria-labelledby="sp-door-title"
                onClose={onClose}
                onCancel={onEscape}
                {...backdropHandlers}
            >
                {isShown && (
                    <ChangeConnectionDoor offered={offered} leaveProgress={leaveProgress} onLeaveProgress={onLeaveProgress} onDone={onClose} />
                )}
            </dialog>
        </div>
    );
}
