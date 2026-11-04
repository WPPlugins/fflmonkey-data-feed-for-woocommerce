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

import { DoneStepView } from './done-step-view';
import { useDoneStep } from './use-done-step';

type DoneStepProps = { onFinish: () => void; onPickDistributors: () => void; isBusy: boolean };

/**
 * The last screen: the import starts on its own, or the way back to distributors when none is turned on.
 *
 * @param props What finishing and going back do, and whether finishing is out.
 * @returns The card for the store's state.
 */
export function DoneStep({ onFinish, onPickDistributors, isBusy }: DoneStepProps) {
    const done = useDoneStep();

    return (
        <DoneStepView
            data={done.data}
            laterSteps={done.laterSteps}
            setUp={done.setUp}
            productsGoing={done.productsGoing}
            isBusy={isBusy}
            onFinish={onFinish}
            onPickDistributors={onPickDistributors}
        />
    );
}
