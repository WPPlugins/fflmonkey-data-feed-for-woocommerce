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


import { Pagination } from '../../components/pagination/pagination';
import { t } from '../../i18n/index';

import { DocumentRowView } from './document-row-view';
import { DropAreaView } from './drop-area-view';
import type { FflContributionsState } from './use-ffl-contributions';

/**
 * The Dealer licences screen's markup: the drop area and how the drop is going, the filters, then a compact table of
 * the documents the store uploaded.
 *
 * @param props.state The screen's state and actions.
 * @returns The screen.
 */
export function FflContributionsView({ state }: { state: FflContributionsState }) {
    if (state.isLoading) {
        return <p className="transfers-loading">{t('Loading contributions…')}</p>;
    }

    if (state.hasFailed) {
        return (
            <div className="notice notice-error">
                <p>{state.failureMessage}</p>
            </div>
        );
    }

    return (
        <div className="transfers dl">
            <section className="transfers-card">
                <div className="transfers-card-head">
                    <div>
                        <h2>{t('Dealer licences')}</h2>
                        <p className="transfers-sub">
                            {t('Licences and SOT stamps of dealers you have worked with, as many as you have. FFL Monkey reads each one and matches it to ATF\'s list of licensees.')}
                        </p>
                    </div>
                    <input
                        type="search"
                        value={state.typed}
                        onChange={event => state.setTyped(event.target.value)}
                        placeholder={t('Search dealer, number or city')}
                        aria-label={t('Search dealer licences')}
                    />
                </div>
                <div className="dl-upload">
                    <DropAreaView isOver={state.isOver} handlers={state.dropHandlers} onChoose={state.onChoose} />
                    {state.batchLine && (
                        <div className="dl-batch" role="status">
                            <span>{state.batchLine.sentence}</span>
                            {state.batchLine.progress !== null && (
                                <div className="dl-bar">
                                    <span style={{ width: `${Math.round(state.batchLine.progress * 100)}%` }} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div className="dl-filters">
                    {state.filters.map(filter => (
                        <button key={filter.key} type="button" aria-pressed={filter.isPressed} onClick={() => state.chooseFilter(filter.key)}>
                            {filter.label} <span className="dl-count">({filter.count})</span>
                        </button>
                    ))}
                </div>
                <table className="dl-rows">
                    <thead>
                        <tr>
                            <th>{t('Dealer')}</th>
                            <th>{t('Licence number')}</th>
                            <th>{t('Document')}</th>
                            <th>{t('Location')}</th>
                            <th>{t('Expires')}</th>
                            <th>{t('Status')}</th>
                            <th>{t('Uploaded')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {state.isLoadingRows && (
                            <tr>
                                <td colSpan={7} className="dl-empty">
                                    {t('Loading contributions…')}
                                </td>
                            </tr>
                        )}
                        {state.isEmpty ? (
                            <tr>
                                <td colSpan={7} className="dl-empty">
                                    {state.hasNarrowed ? t('No documents here.') : t('No dealer licences uploaded yet. Drop the licences and SOT stamps you have collected above.')}
                                </td>
                            </tr>
                        ) : (
                            state.rows.map(row => <DocumentRowView key={row.key} row={row} />)
                        )}
                    </tbody>
                </table>
                <Pagination current={state.page} last={state.lastPage} onChange={state.setPage} />
                <div className="transfers-card-foot">
                    <span>
                        {t('A matched licence is on file with your store: at checkout, buyers see "FFL on file" on that dealer. Licences buyers upload at checkout stay on their orders.')}
                    </span>
                </div>
            </section>
        </div>
    );
}
