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

import { t } from '../../../i18n/index';
import { LoadingStatus, SkeletonBar } from '../../../shared/skeleton';

/** The messages drawn while the ticket loads: whose side each is on, and how wide each of its bubbles is. */
const GROUPS: readonly { side: 'theirs' | 'mine'; widths: readonly number[] }[] = [
    { side: 'mine', widths: [340, 220] },
    { side: 'theirs', widths: [380] },
    { side: 'mine', widths: [260] },
];

/**
 * The ticket's pane while it loads: the header's subject and code, a few message bubbles on either side, and the reply
 * box, as grey shapes.
 *
 * @returns The pane's skeleton, and a status line for screen readers.
 */
export function ConversationSkeleton() {
    return (
        <div className="ffl-conv__in">
            <LoadingStatus label={t('Loading the ticket…')} />
            <div className="ffl-conv__skeleton" aria-busy="true">
                <div className="ffl-conv__head" aria-hidden="true">
                    <div className="ffl-conv__title">
                        <SkeletonBar width={260} height={16} />
                        <SkeletonBar width={170} className="ffl-conv__skeleton-sub" />
                    </div>
                </div>
                <div className="ffl-thread" aria-hidden="true">
                    <div className="ffl-thread__in">
                        {GROUPS.map((group, groupIndex) => (
                            <div key={groupIndex} className={`ffl-group ffl-group--${group.side}`}>
                                <div className="ffl-group__lane">
                                    <SkeletonBar className="ffl-av" />
                                    <div className="ffl-group__stack">
                                        {group.widths.map((width, bubbleIndex) => (
                                            <SkeletonBar key={bubbleIndex} width={width} height={42} className="ffl-conv__skeleton-bubble" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="ffl-composer" aria-hidden="true">
                    <SkeletonBar height={52} className="ffl-conv__skeleton-composer" />
                </div>
            </div>
        </div>
    );
}
