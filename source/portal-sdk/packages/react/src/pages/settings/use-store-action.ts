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

import { useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../i18n/index';
import { useHostConnection, type ActionOutcome } from '../../lib/host-bridge';

/**
 * Runs one of the store's own actions (start an import, test the connection, disconnect) and says what came back.
 *
 * @returns The host connection, whether the store can be read, the action running, and `perform` and `can`.
 */
export function useStoreAction() {
    const host = useHostConnection();
    const [busyAction, setBusyAction] = useState<string | null>(null);

    const perform = async (action: string, label: string, confirmText?: string): Promise<ActionOutcome> => {
        setBusyAction(action);
        const outcome = await host.run(action, confirmText);
        setBusyAction(null);
        notify(outcome, label);

        return outcome;
    };

    const isReady = host.status === 'ready' && host.facts !== null;

    return {
        ...host,
        isReady,
        busyAction,
        perform,
        /** Offered only when the store can be read and the host said it runs this. */
        can: (action: string) => isReady && host.can.includes(action),
    };
}

/**
 * Toasts what the store answered, styled as the store asked.
 *
 * @param outcome What the host answered.
 * @param label The action's name, for a notice the store left blank.
 */
function notify(outcome: ActionOutcome, label: string): void {
    const noticeText = outcome.notice || (outcome.ok ? t('{action} done.', { action: label }) : t('{action} did not run.', { action: label }));

    if (outcome.kind === 'error') {
        toast.error(noticeText);

        return;
    }

    if (outcome.kind === 'warning') {
        toast.warning(noticeText);

        return;
    }

    toast.success(noticeText);
}
