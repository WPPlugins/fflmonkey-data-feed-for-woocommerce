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

import { CredentialsDialog } from './credentials-dialog';
import { DistributorCell } from './distributor-cell';
import { ConnectionStatusPill } from './connection-status';
import { DistributorsSkeletonView } from './distributors-skeleton-view';
import { DistributorsTableHead } from './distributors-table-head';
import { RowActions } from './row-actions';
import type { DistributorsBoard } from './use-distributors-board';
import { t } from '../../i18n/index';

/**
 * The board: the empty-selection notice, the credentials dialog, the search and one table of every distributor.
 *
 * @param props       The view's props.
 * @param props.board The board's state and handlers.
 * @param props.shouldWarnWhenEmpty Whether to warn that nothing syncs while no distributor is connected.
 * @returns The board.
 */
export function DistributorsBoardView({
    board,
    shouldWarnWhenEmpty = true,
}: {
    board: DistributorsBoard;
    shouldWarnWhenEmpty?: boolean;
}) {
    if (board.status === 'loading') {
        return <DistributorsSkeletonView />;
    }

    if (board.status === 'error') {
        return (
            <div className="notice notice-error">
                <p>
                    {board.loadError}
                </p>
            </div>
        );
    }

    return (
        <>
            {shouldWarnWhenEmpty && board.hasNoneSelected && (
                <div className="notice notice-warning" style={{ margin: '0 0 16px', padding: '10px 12px' }}>
                    <p style={{ margin: 0 }}>
                        <strong>{t('No distributors are connected yet, so your store is receiving nothing.')}</strong>{' '}
                        {t('Connect the distributors you actually buy from below. Your catalogue builds itself from there.')}
                    </p>
                </div>
            )}

            <CredentialsDialog dialog={board.dialog} />

            <div className="dist-toolbar">
                <div className="search-box">
                    <input
                        type="search"
                        value={board.search}
                        onChange={event => board.onSearchChange(event.currentTarget.value)}
                        placeholder={t('Search distributors')}
                        aria-label={t('Search distributors')}
                    />
                </div>
            </div>

            <table className="table distributors-table">
                <DistributorsTableHead />
                <tbody>
                    {board.rows.length === 0 ? (
                        <tr>
                            <td colSpan={3} className="dist-no-match">
                                {t('No distributors match “{search}”.', { search: board.search })}
                            </td>
                        </tr>
                    ) : (
                        board.rows.map(row => (
                            <tr key={row.distributor.slug}>
                                <td>
                                    <DistributorCell distributor={row.distributor} />
                                </td>
                                <td>
                                    <ConnectionStatusPill isSelected={row.isSelected} account={row.account} />
                                </td>
                                <td className="actions-col">
                                    <RowActions
                                        name={row.distributor.name}
                                        isSelected={row.isSelected}
                                        hasAccount={row.account !== null}
                                        isBusy={row.isBusy}
                                        onConnect={() => board.onConnect(row.distributor.slug)}
                                        onDisconnect={() => board.onDisconnect(row.distributor.slug)}
                                    />
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </>
    );
}
