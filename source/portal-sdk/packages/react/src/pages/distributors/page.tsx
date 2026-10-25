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

import { DistributorsBoardView } from './distributors-board-view';
import { useDistributorsBoard } from './use-distributors-board';
import { t } from '../../i18n/index';

/**
 * /data-feed/distributors: the distributors a merchant buys from, one Connect or Disconnect per row.
 *
 * @returns The page.
 */
export function Distributors() {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>{t('Distributors')}</h3>
            </div>
            <p className="content-description">
                {t('The distributors you buy from. Connect each one with your own account details; nothing syncs into your store until at least one is connected, and we source each product from whichever connected distributor is cheapest.')}
            </p>

            <DistributorsBoard />
        </div>
    );
}

/**
 * The board on its own, shared with the onboarding step.
 *
 * @param props                     The board's props.
 * @param props.shouldWarnWhenEmpty Whether to warn that nothing syncs while no distributor is connected.
 * @returns The board.
 */
export function DistributorsBoard({ shouldWarnWhenEmpty = true }: { shouldWarnWhenEmpty?: boolean }) {
    const board = useDistributorsBoard();

    return <DistributorsBoardView board={board} shouldWarnWhenEmpty={shouldWarnWhenEmpty} />;
}
