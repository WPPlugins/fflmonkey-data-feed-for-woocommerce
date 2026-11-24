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

import type { HealthSharingState } from '../../../../core/src/index';
import { useHost } from '../../host/context';
import { t } from '../../i18n/index';

import { healthSharingFailure } from './health-sharing-model';

/**
 * The website health switch: the state the host holds, the value being saved, and the save, which says how it went
 * (the store's own reason when it refused).
 *
 * @returns Null where the host has no switch; else whether sharing is on (the wanted value while it saves), whether the
 *          website's configuration sets it, whether a save is running, and the change.
 */
export function useHealthSharing() {
    const { healthSharing } = useHost();
    const [saved, setSaved] = useState<HealthSharingState | null>(() => healthSharing?.state() ?? null);
    const [wanted, setWanted] = useState<boolean | null>(null);

    const setShared = async (isOn: boolean): Promise<void> => {
        if (!healthSharing || saved === null || saved.isPinned || wanted !== null) return;

        setWanted(isOn);

        try {
            const answer = await healthSharing.save(isOn);

            setSaved(answer);
            toast.success(answer.isOn ? t('Website health is shared with FFL Monkey.') : t('Website health is no longer shared with FFL Monkey.'));
        } catch (failure) {
            toast.error(healthSharingFailure(failure));
        } finally {
            setWanted(null);
        }
    };

    if (!healthSharing || saved === null) return null;

    return { isOn: wanted ?? saved.isOn, isPinned: saved.isPinned, isSaving: wanted !== null, setShared };
}
