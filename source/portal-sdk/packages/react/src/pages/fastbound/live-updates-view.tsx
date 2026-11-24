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

import type { FastBoundLiveUpdates } from './fastbound';
import { asMinute, liveUpdatesSentence, relativeTime } from './fastbound-model';
import { t, tNodes } from '../../i18n/index';

/**
 * What live updates are doing, in a sentence: on and when FastBound last sent a change, or what keeps them off.
 *
 * @param props Live updates as the backend sent them, and the clock.
 * @returns The sentence.
 */
export function LiveUpdatesView({ liveUpdates, now }: { liveUpdates: FastBoundLiveUpdates; now: number }) {
    if (liveUpdates.status !== 'on') return <>{liveUpdatesSentence(liveUpdates)}</>;

    if (!liveUpdates.last_event_at) return <>{t('On. No change from FastBound yet.')}</>;

    return (
        <>
            {tNodes('On. Last change from FastBound {when}.', {
                when: (
                    <time dateTime={liveUpdates.last_event_at} title={asMinute(liveUpdates.last_event_at)}>
                        {relativeTime(liveUpdates.last_event_at, now)}
                    </time>
                ),
            })}
        </>
    );
}
