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

import type { LeaveProgress, PlanKnowledge, UpdateLeaveProgress } from './change-connection-options';
import { LeavingStepsView } from './leaving-steps-view';
import { useLeavingSteps } from './use-leaving-steps';

type LeavingStepsProps = {
    planKnowledge: PlanKnowledge;
    isBilled: boolean;
    isTrial: boolean;
    /** When a plan cancelled for the end of its period ends, from billing; null while it renews. */
    endsAt: string | null;
    progress: LeaveProgress;
    onProgress: UpdateLeaveProgress;
    onClose: () => void;
};

/**
 * The three steps of leaving: cancel the plan, remove the products, disconnect.
 *
 * @param props What billing knows about the plan and when it ends, what was already done on the way out, and what to do on Close.
 * @returns The steps.
 */
export function LeavingSteps({ planKnowledge, isBilled, isTrial, endsAt, progress, onProgress, onClose }: LeavingStepsProps) {
    const steps = useLeavingSteps(planKnowledge, isBilled, endsAt, progress, onProgress);

    return (
        <LeavingStepsView
            planKnowledge={planKnowledge}
            isBilled={isBilled}
            isTrial={isTrial}
            cancelledNote={steps.cancelledNote}
            hasVouched={steps.hasVouched}
            hasRemoved={steps.hasRemoved}
            typedWord={steps.typedWord}
            isPlanDone={steps.isPlanDone}
            isWordTyped={steps.isWordTyped}
            removeLockedReason={steps.removeLockedReason}
            disconnectLockedReason={steps.disconnectLockedReason}
            isBusy={steps.isBusy}
            isCancelling={steps.isCancelling}
            busyAction={steps.busyAction}
            onVouch={steps.vouch}
            onTypeWord={steps.typeWord}
            onCancelPlan={steps.cancelPlan}
            onRemoveProducts={steps.removeProducts}
            onDisconnect={steps.disconnect}
            onClose={onClose}
        />
    );
}
