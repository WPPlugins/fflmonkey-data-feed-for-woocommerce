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

import { toast } from 'sonner';

import { t } from '../../i18n/index';
import { useConfirm } from '../../shared/confirm-dialog';

import { useUpsertSettingMutation } from './api';
import { PAUSE_KEY, pauseQuestion } from './store-health-model';

/**
 * Pausing and resuming updates to the store: each asks first, then writes the setting.
 *
 * @returns Whether a write is running, and the action, which answers whether the setting was written.
 */
export function useUpdatesPause() {
    const [upsert, upsertState] = useUpsertSettingMutation();
    const confirm = useConfirm();

    const setPaused = async (shouldPause: boolean): Promise<boolean> => {
        const isConfirmed = await confirm(pauseQuestion(shouldPause));

        if (!isConfirmed) return false;

        try {
            await upsert({ key: PAUSE_KEY, value: !shouldPause }).unwrap();
            toast.success(shouldPause ? t('Updates paused.') : t('Updates resumed. What changed meanwhile is being sent.'));

            return true;
        } catch {
            toast.error(shouldPause ? t('Could not pause updates. Try again in a moment.') : t('Could not resume updates. Try again in a moment.'));

            return false;
        }
    };

    return { isSaving: upsertState.isLoading, setPaused };
}
