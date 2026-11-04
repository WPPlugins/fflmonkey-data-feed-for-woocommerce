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

import { t } from '../../i18n/index';
import { ReadyListView } from '../../shared/ready-list-view';

import { TransferRowView } from './transfer-row-view';
import { TransfersSkeletonView } from './transfers-skeleton-view';
import type { FflTransfersState } from './use-ffl-transfers';

/**
 * The Transfers tab's markup: every open firearm order by whom it waits on, with this month's shipments under it.
 *
 * @param props.state The tab's state and actions.
 * @returns The screen.
 */
export function FflTransfersView({ state }: { state: FflTransfersState }) {
    if (state.isLoading) {
        return <TransfersSkeletonView />;
    }

    if (state.hasFailed) {
        return (
            <div className="notice notice-error">
                <p>{state.failureMessage}</p>
            </div>
        );
    }

    if (state.isBeforeFirstOrder) {
        return <BeforeFirstOrderView state={state} />;
    }

    return (
        <div className="transfers">
            <section className="transfers-card">
                <div className="transfers-card-head">
                    <div>
                        <h2>{t('Transfers')}</h2>
                        <p className="transfers-sub">{t('Every firearm order until it ships, by whom it waits on.')}</p>
                    </div>
                    <input
                        type="search"
                        value={state.query}
                        onChange={event => state.setQuery(event.target.value)}
                        placeholder={t('Order, buyer or dealer')}
                        aria-label={t('Search transfers')}
                    />
                </div>
                <div className="transfers-tiles">
                    {state.tiles.map(tile => (
                        <button key={tile.party} type="button" className={`is-${tile.party}`} onClick={() => state.jumpTo(tile.party)}>
                            <span className="transfers-tile-count">{tile.count}</span>
                            <span className="transfers-tile-label">{tile.title}</span>
                            {tile.hint && <span className="transfers-tile-hint">{tile.hint}</span>}
                        </button>
                    ))}
                </div>
                {state.groups.map(group => (
                    <div key={group.party} className="transfers-group" ref={node => state.registerGroup(group.party, node)}>
                        <h3>
                            {group.title}
                            <span className="transfers-group-count">{group.rows.length}</span>
                        </h3>
                        <table className="transfers-rows">
                            <tbody>
                                {group.rows.map(row => (
                                    <TransferRowView key={row.id} row={row} onOpen={state.open} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
                {state.groups.length === 0 ? (
                    <p className="transfers-empty">
                        {state.hasOpen ? t('No open transfer matches that search.') : t('No open transfers. Nothing is waiting on anyone right now.')}
                    </p>
                ) : null}
                <div className="transfers-card-foot">
                    <span>{state.shippedLine}</span>
                    {state.shippedHref ? <a href={state.shippedHref}>{t('See shipped transfers')}</a> : null}
                </div>
            </section>
        </div>
    );
}

/**
 * The tab on a store that has never had a firearm order: what stands between it and its first one, and what will show here.
 *
 * @param props.state The tab's state and actions.
 * @returns The screen.
 */
function BeforeFirstOrderView({ state }: { state: FflTransfersState }) {
    return (
        <div className="transfers">
            <h2 className="transfers-first-title">{t('Transfers')}</h2>
            {state.firstOrderRows.length > 0 && (
                <ReadyListView title={t('Getting ready for your first firearm order')} rows={state.firstOrderRows}>
                    <span>
                        {state.shopUrl && (
                            <>
                                {t('Try it: put a firearm in your cart and go to checkout.')}{' '}
                                <a href={state.shopUrl} target="_top">{t('Open my website')}</a>
                            </>
                        )}
                    </span>
                    <span>{t('Goes away with your first order.')}</span>
                </ReadyListView>
            )}
            <p className="transfers-first-empty">{t('No firearm orders yet. Each one appears here, with the request to its dealer.')}</p>
        </div>
    );
}
