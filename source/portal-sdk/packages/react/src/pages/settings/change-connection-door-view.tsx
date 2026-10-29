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


import { RotateCcw, X } from 'lucide-react';

import { t } from '../../i18n/index';

import type { OfferedOutcomes } from './change-connection-options';
import { DoorFootView } from './door-foot-view';
import { DoorPaneView } from './door-pane-view';
import { DoorRailView } from './door-rail-view';
import type { DoorState } from './use-change-connection-door';

type ChangeConnectionDoorViewProps = {
    door: DoorState;
    offered: OfferedOutcomes;
    onDone: () => void;
};

/**
 * The open dialog: the steps down the side, the one on screen beside them, and its button in the band at the foot.
 *
 * @param props The door's state, the outcomes offered, and what closes the window.
 * @returns The dialog's content.
 */
export function ChangeConnectionDoorView({ door, offered, onDone }: ChangeConnectionDoorViewProps) {
    return (
        <div className="confirm-dialog-inner">
            <button type="button" className="confirm-dialog-close" aria-label={t('Close')} onClick={onDone}>
                <X aria-hidden="true" />
            </button>
            <div className="sp-door-top">
                <span className="confirm-dialog-tone confirm-dialog-tone--neutral" aria-hidden="true">
                    <RotateCcw />
                </span>
                <div className="confirm-dialog-text">
                    <h2 id="sp-door-title" className="confirm-dialog-title">{t('Change connection')}</h2>
                </div>
            </div>
            <div className="sp-wizard">
                <DoorRailView steps={door.steps} stepIndex={door.stepIndex} />
                <div className="sp-pane">
                    <DoorPaneView door={door} offered={offered} />
                </div>
            </div>
            <DoorFootView door={door} onDone={onDone} />
        </div>
    );
}
