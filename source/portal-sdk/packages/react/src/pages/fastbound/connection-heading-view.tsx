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

import { introLine } from './subscription-model';

type ConnectionHeadingViewProps = {
    title: string;
    /** How often the backend reads FastBound, for the sentence under the heading. */
    syncEveryMinutes: number;
    /** The heading's button, at its right end. */
    action?: ReactNode;
};

/**
 * The connection's heading with the tan rule, its button, and what FastBound does.
 *
 * @param props The heading, how often the backend reads FastBound, and the button.
 * @returns The heading and the sentence.
 */
export function ConnectionHeadingView({ title, syncEveryMinutes, action }: ConnectionHeadingViewProps) {
    return (
        <>
            <div className="content-header">
                <h3>{title}</h3>
                {action}
            </div>
            <p className="content-description">{introLine(syncEveryMinutes)}</p>
        </>
    );
}
