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


import type { ReactNode } from 'react';

import { t } from '../../i18n/index';

import type { DoorState } from './use-change-connection-door';

type DoorFootViewProps = {
    door: DoorState;
    onDone: () => void;
};

/**
 * The band at the window's foot: on the choice, Cancel and Continue; on a step, Back and the step's own button.
 *
 * @param props The door's state and what closes the window.
 * @returns The band.
 */
export function DoorFootView({ door, onDone }: DoorFootViewProps) {
    if (door.step === 'choose') {
        return (
            <div className="confirm-dialog-actions">
                <span className="sp-door-hint">{t("Nothing runs until you press a step's button.")}</span>
                <button type="button" className="button" onClick={onDone}>{t('Cancel')}</button>
                <button type="button" className="button button-primary" onClick={door.next}>{t('Continue')}</button>
            </div>
        );
    }

    return (
        <div className="confirm-dialog-actions">
            <button type="button" className="button sp-door-back" disabled={door.isWorking} onClick={door.back}>{t('Back')}</button>
            <StepAction door={door} />
        </div>
    );
}

/**
 * The button that runs the step on screen, or Continue once the step needs nothing more.
 *
 * @param props The door's state.
 * @returns The button.
 */
function StepAction({ door }: { door: DoorState }) {
    if (door.step === 'reconnect') {
        return (
            <button type="button" className="button button-primary" disabled={door.isWorking} onClick={() => void door.reconnect()}>
                {door.busyAction === 'reconnect' ? t('Working…') : t('Reconnect')}
            </button>
        );
    }

    if (door.step === 'keep') {
        return (
            <button type="button" className="button button-primary" disabled={door.isWorking} onClick={() => void door.disconnect()}>
                {door.busyAction === 'disconnect' ? t('Working…') : t('Disconnect')}
            </button>
        );
    }

    if (door.step === 'cancel') return <PlanAction door={door} />;
    if (door.step === 'remove') return <RemoveAction door={door} />;

    return (
        <button type="button" className="button button-danger" disabled={door.isWorking} onClick={() => void door.leaving.disconnect()}>
            {door.leaving.busyAction === 'disconnect' ? t('Working…') : t('Disconnect')}
        </button>
    );
}

/**
 * The plan step's button: Cancel plan while a paid plan runs, then Continue once the plan is dealt with.
 *
 * @param props The door's state.
 * @returns The button.
 */
function PlanAction({ door }: { door: DoorState }) {
    const { planKnowledge, isBilled, leaving } = door;

    if (planKnowledge === 'known' && isBilled && leaving.cancelledNote === null) {
        return (
            <button type="button" className="button button-danger" disabled={door.isWorking} onClick={() => void leaving.cancelPlan()}>
                {leaving.isCancelling ? t('Cancelling…') : t('Cancel plan')}
            </button>
        );
    }

    return <ContinueButton isEnabled={leaving.isPlanDone} onClick={door.next} />;
}

/**
 * The removal step's button: Remove products, locked until REMOVE is typed, then Continue once it started.
 *
 * @param props The door's state.
 * @returns The button, with why it is locked on hover.
 */
function RemoveAction({ door }: { door: DoorState }) {
    const { leaving } = door;

    if (leaving.hasRemoved) return <ContinueButton isEnabled onClick={door.next} />;

    return (
        <WhyLocked id="sp-remove-why" reason={leaving.removeLockedReason}>
            <button type="button" className="button button-danger" disabled={!leaving.isWordTyped || door.isWorking}
                aria-describedby={leaving.removeLockedReason ? 'sp-remove-why' : undefined}
                onClick={() => void leaving.removeProducts()}>
                {leaving.busyAction === 'teardown' ? t('Working…') : t('Remove products')}
            </button>
        </WhyLocked>
    );
}

/**
 * Continue to the next step.
 *
 * @param props Whether it may be pressed, and the handler.
 * @returns The button.
 */
function ContinueButton({ isEnabled, onClick }: { isEnabled: boolean; onClick: () => void }) {
    return <button type="button" className="button button-primary" disabled={!isEnabled} onClick={onClick}>{t('Continue')}</button>;
}

type WhyLockedProps = {
    id: string;
    reason: string | null;
    children: ReactNode;
};

/**
 * A step's button that may be locked, with why on hover. The wrapper carries the hover, because a disabled button does
 * not report one in every browser; the button's `aria-describedby` points at the tooltip for a screen reader.
 *
 * @param props The tooltip's id, why the button is locked (null when it is not), and the button.
 * @returns The button, with its tooltip while it is locked.
 */
function WhyLocked({ id, reason, children }: WhyLockedProps) {
    return (
        <span className="sp-tip">
            {children}
            {reason !== null && <span role="tooltip" id={id} className="sp-tip__bubble">{reason}</span>}
        </span>
    );
}
