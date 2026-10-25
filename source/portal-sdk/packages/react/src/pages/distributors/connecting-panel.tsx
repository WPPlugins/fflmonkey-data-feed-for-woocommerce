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

import { initialsOf } from './distributors-model';
import { useConnectingPanel } from './use-connecting-panel';

/** The panel's props. */
type ConnectingPanelProps = {
    name: string;
    logoUrl: string | null;
    phase: 'checking' | 'connected';
    isVerified: boolean;
};

/**
 * The live check: the distributor on one side, us on the other, traffic between, and a tick when it is done.
 *
 * @param props            The panel's props.
 * @param props.name       The distributor's name.
 * @param props.logoUrl    The distributor's logo, or null.
 * @param props.phase      checking or connected.
 * @param props.isVerified Whether the distributor checked the login.
 * @returns The panel.
 */
export function ConnectingPanel({ name, logoUrl, phase, isVerified }: ConnectingPanelProps) {
    const panel = useConnectingPanel(name, phase === 'connected', isVerified);

    return (
        <div className={panel.isDone ? 'connect-progress is-done' : 'connect-progress'} role="status">
            <div className="connect-track" aria-hidden="true">
                <span className="connect-node connect-node-them">
                    {logoUrl && !panel.logo.hasFailed ? (
                        <img src={logoUrl} alt="" onError={panel.logo.markFailed} />
                    ) : (
                        <span className="connect-initials">{initialsOf(name)}</span>
                    )}
                </span>
                <span className="connect-line">
                    <span className="connect-pulse" />
                    <span className="connect-pulse" />
                    <span className="connect-pulse" />
                    <span className="connect-check">
                        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                            <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
                        </svg>
                    </span>
                </span>
                <span className="connect-node connect-node-us">
                    <img src={panel.markUrl} alt="" />
                </span>
            </div>

            <p className="connect-title">{panel.title}</p>
            <p className="connect-sub">{panel.detail}</p>

            {!panel.isDone && (
                <div className="connect-bar" aria-hidden="true">
                    <span />
                </div>
            )}
        </div>
    );
}
