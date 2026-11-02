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

import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import type { HomePayload } from './api';
import { productsInStore, type HomeFigures } from './home-model';
import { AttentionList, Departments, MonthPicker, NoteLines, TopSellers } from './panels';
import { money, type HostSales } from './sales';
import { SalesCard } from './sales-card';
import { SetupChecklist } from './setup-checklist';
import { StoreIcon } from './store-icon';
import { t, tn } from '../../i18n/index';

type HomeViewProps = {
    data: HomePayload;
    figures: HomeFigures;
    month: string;
    currentMonth: string;
    sales: HostSales;
    onMonthChange: (month: string) => void;
    /** A store's own website: no plugin adds up its sales or reports its health, so neither is shown. */
    isOwnWebsite: boolean;
};

/** The Home board: the store's health, what needs doing, the month's sales and its tiles. */
export function HomeView({ data, figures, month, currentMonth, sales, onMonthChange, isOwnWebsite }: HomeViewProps) {
    const { actions, notes, isSettingUp, report, hasSales, period, marginPercent } = figures;
    const hasSalesBoard = !isOwnWebsite;
    const noteLines = notes.length > 0 ? <NoteLines notes={notes} /> : undefined;

    return (
        <div className="content-wrapper">
            <div className="hd-head">
                <div>
                    <h3 className="hd-name">
                        <StoreIcon source={data.license.icon_url} />
                        {data.license.name || t('Your store')}
                    </h3>
                    {!isOwnWebsite && (
                        <p className="hd-health">
                            <StoreHealth store={data.store} criticalCount={figures.criticalCount} />
                        </p>
                    )}
                </div>
                {!isSettingUp && hasSalesBoard && (
                    <MonthPicker month={month} latest={currentMonth} earliest={figures.earliestMonth} onChange={onMonthChange} />
                )}
            </div>

            <Alerts data={data} />

            {isSettingUp && figures.setupAlerts.length > 0 && <AttentionList actions={figures.setupAlerts} />}

            {isSettingUp && <SetupChecklist progress={figures.setup} />}

            {!isSettingUp && actions.length === 0 && (
                <div className="hd-allclear">
                    <span className="hd-allclear__tick" aria-hidden="true">✓</span>
                    <span>
                        <b>{t('Nothing needs you.')}</b> {t('Your distributors are connected and every change reached your store.')}
                    </span>
                </div>
            )}

            {!isSettingUp && actions.length === 0 && noteLines && <p className="hd-notes">{noteLines}</p>}

            {hasSalesBoard && (
                <div className={`hd-top${actions.length === 0 || isSettingUp ? ' is-solo' : ''}`}>
                    <SalesCard
                        month={month}
                        status={sales.status}
                        report={report}
                        error={sales.error}
                        nextStep={figures.nextStep}
                    />
                    {!isSettingUp && actions.length > 0 && <AttentionList actions={actions} footer={noteLines} />}
                </div>
            )}

            {!hasSalesBoard && !isSettingUp && actions.length > 0 && (
                <div className="hd-top is-solo">
                    <AttentionList actions={actions} footer={noteLines} />
                </div>
            )}

            {!isSettingUp && !hasSalesBoard && (
                <div className="hd-tiles">
                    <ProductsTile data={data} />
                </div>
            )}

            {!isSettingUp && hasSalesBoard && (
                <div className="hd-tiles">
                    <Tile
                        label={t('Orders')}
                        value={report ? report.orders.toLocaleString() : t('Not known')}
                        sub={t('containing feed products')}
                    />
                    <Tile
                        label={t('Average order')}
                        value={!report ? t('Not known') : report.orders > 0 ? money(report.total / report.orders, false, report.currency) : t('None')}
                        sub={t('feed products only')}
                    />
                    <Tile
                        label={t('Estimated margin')}
                        value={report && report.cost !== null && marginPercent !== null ? money(report.total * (marginPercent / 100), false, report.currency) : t('Not known')}
                        sub={marginPercent !== null ? t("{percent}% of sales, at today's cost", { percent: marginPercent }) : t('needs a cost on your products')}
                    />
                    <ProductsTile data={data} />
                </div>
            )}

            {!isSettingUp && hasSalesBoard && hasSales && report && (
                <div className="hd-pair">
                    <TopSellers rows={report.top} period={period} currency={report.currency} />
                    <Departments
                        rows={report.departments}
                        previous={report.previous?.departments ?? null}
                        period={period}
                        total={report.total}
                        currency={report.currency}
                    />
                </div>
            )}
        </div>
    );
}

/** The products tile: how many are in the store, and how many it could import. */
function ProductsTile({ data }: { data: HomePayload }) {
    const count = productsInStore(data.store);

    return (
        <Tile
            label={t('Products in your store')}
            value={count === null ? t('Not known') : count.toLocaleString()}
            sub={
                <Link to="/data-feed/product-feed">
                    {t('{count} available to import', { count: data.feed.visible.toLocaleString() })}
                </Link>
            }
        />
    );
}

/** One figure with its label and a line under it. */
function Tile({ label, value, sub }: { label: string; value: string; sub: ReactNode }) {
    return (
        <div className="hd-card hd-tile">
            <span className="hd-tile__lab">{label}</span>
            <span className="hd-tile__val">{value}</span>
            <span className="hd-tile__sub">{sub}</span>
        </div>
    );
}

/** The notices above the board. */
function Alerts({ data }: { data: HomePayload }) {
    return (
        <>
            {data.license.status === 'suspended' && (
                <Notice tone="error">
                    <strong>{t('Sync is paused on this licence.')}</strong>{' '}
                    {t('Nothing has been deleted and your settings are untouched. Contact us and we will sort it out.')}
                </Notice>
            )}

        </>
    );
}

/** A wp-admin notice in one of two tones. */
function Notice({ tone, children }: { tone: 'warning' | 'error'; children: ReactNode }) {
    return (
        <div className={`notice notice-${tone === 'error' ? 'error' : 'warning'}`} style={NOTICE}>
            <p style={{ margin: 0 }}>{children}</p>
        </div>
    );
}

/** Connected, quiet, or never seen, in one line at the top. */
function StoreHealth({ store, criticalCount }: { store: HomePayload['store']; criticalCount: number }) {
    if (store.never_connected) {
        return <span style={{ color: 'var(--ffl-warn-ink)' }}>{t('● Waiting for your store to connect')}</span>;
    }

    if (store.quiet) {
        return (
            <span style={{ color: 'var(--ffl-error)' }}>
                ● {t('Not heard from your store in over {hours} hours, prices may be going stale', { hours: store.quiet_after_hours })}
            </span>
        );
    }

    if (criticalCount > 0) {
        return (
            <span style={{ color: 'var(--ffl-error)' }}>
                ● {tn('Connected, but one thing is stopping updates. See below.', 'Connected, but {count} things are stopping updates. See below.', criticalCount)}
            </span>
        );
    }

    return <span style={{ color: 'var(--ffl-ok-ink)' }}>{t('● Connected')}</span>;
}

const NOTICE: CSSProperties = { margin: '0 0 12px', padding: '10px 12px' };
