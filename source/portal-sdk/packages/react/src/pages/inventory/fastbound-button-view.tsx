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

import { forwardRef } from 'react';

import { statusOfConnection } from './fastbound-model';
import { StatusDot } from './status-dot-view';
import type { FastBoundState } from './use-fast-bound';
import { t } from '../../i18n/index';

type FastBoundButtonProps = { fastBound: FastBoundState; onOpen: () => void };

/**
 * The page header's FastBound button: "Connect FastBound", or "FastBound" behind a dot once connected.
 *
 * @param props The connection as the page holds it, and what opening does.
 * @param ref The button, for the page to give focus back to.
 * @returns The button, or nothing until the connection has been read.
 */
export const FastBoundButton = forwardRef<HTMLButtonElement, FastBoundButtonProps>(
    function FastBoundButton({ fastBound, onOpen }, ref) {
        if (!fastBound.data) return null;
        const { connection } = fastBound;

        return (
            <button ref={ref} type="button" className="button" onClick={onOpen}>
                {connection ? (
                    <>
                        <StatusDot tone={statusOfConnection(connection).tone} />
                        {t('FastBound')}
                    </>
                ) : (
                    t('Connect FastBound')
                )}
            </button>
        );
    },
);
