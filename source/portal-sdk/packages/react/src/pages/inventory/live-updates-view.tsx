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
import { asMinute, canTurnOnLiveUpdates, liveUpdatesSentence, relativeTime } from './fastbound-model';
import { t, tNodes } from '../../i18n/index';

type LiveUpdatesViewProps = {
    liveUpdates: FastBoundLiveUpdates;
    now: number;
    isTurningOn: boolean;
    onTurnOn: () => Promise<void>;
};

/**
 * What live updates are doing, in a sentence, with Turn on where pressing it can help.
 *
 * @param props Live updates as the backend sent them, the clock, and Turn on with whether it is out.
 * @returns The sentence, and the button when it is offered.
 */
export function LiveUpdatesView({ liveUpdates, now, isTurningOn, onTurnOn }: LiveUpdatesViewProps) {
    if (liveUpdates.status === 'on') {
        return liveUpdates.last_event_at ? (
            <>
                {tNodes('On. Last change from FastBound {when}.', {
                    when: (
                        <time dateTime={liveUpdates.last_event_at} title={asMinute(liveUpdates.last_event_at)}>
                            {relativeTime(liveUpdates.last_event_at, now)}
                        </time>
                    ),
                })}
            </>
        ) : (
            <>{t('On. No change from FastBound yet.')}</>
        );
    }

    return (
        <>
            {liveUpdatesSentence(liveUpdates)}
            {canTurnOnLiveUpdates(liveUpdates) && (
                <div style={{ marginTop: 6 }}>
                    <button type="button" className="button" onClick={() => void onTurnOn()} disabled={isTurningOn}>
                        {isTurningOn ? t('Turning on…') : t('Turn on')}
                    </button>
                </div>
            )}
        </>
    );
}
