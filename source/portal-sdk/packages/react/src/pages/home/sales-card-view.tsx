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

import { OrdersMap, SalesChart } from './charts';
import { GhostChart } from './ghost-chart';
import { money, type SalesStatus } from './sales';
import { dayOfMonth, type SalesCardContent } from './sales-card-model';
import type { SalesView } from './use-sales-card';
import { dateLocale, t, tn } from '../../i18n/index';

type SalesCardViewProps = {
    month: string;
    monthName: string;
    status: SalesStatus;
    view: SalesView;
    content: SalesCardContent;
    onShowOverTime: () => void;
    onShowByState: () => void;
};

/** The month's sales: the total, how it compares, and two views of it; or the example chart with one sentence over it. */
export function SalesCardView({ month, monthName, status, view, content, onShowOverTime, onShowByState }: SalesCardViewProps) {
    if (content.kind === 'empty') {
        return (
            <section className="hd-card hd-sales">
                <div className="hd-card__head">
                    <div>
                        <h4>{t('Sales from your feed')}</h4>
                        <p>{t('Every order with an FFLMonkey product, per day')}</p>
                    </div>
                </div>
                <GhostChart title={content.title} body={content.body} />
            </section>
        );
    }

    const { shown, comparison } = content;
    const { isRunning, percent, previousName } = comparison;

    return (
        <section className="hd-card hd-sales" aria-busy={status === 'waiting'}>
            <div className="hd-card__head">
                <div>
                    <div className="hd-hero">
                        <span className="hd-hero__big">{money(shown.total, false, shown.currency)}</span>
                        <span className="hd-hero__ctx">
                            {percent === null ? (
                                shown.previous ? '' : t('your first month of sales')
                            ) : (
                                <>
                                    <span className={percent >= 0 ? 'hd-delta-up' : 'hd-delta-down'}>
                                        {percent >= 0 ? '+' : '−'}
                                        {Math.abs(percent)}%
                                    </span>{' '}
                                    {isRunning ? t('on the same days of {month}', { month: previousName }) : t('on {month}', { month: previousName })}
                                </>
                            )}
                        </span>
                    </div>
                    <p>
                        {view === 'time'
                            ? isRunning
                                ? t('Sales of FFLMonkey products per day, {month} 1 to {day} so far', { month: monthName, day: shown.through })
                                : t('Sales of FFLMonkey products per day, all of {month}', { month: monthName })
                            : tn('Where the {count} order shipped, by state', 'Where the {count} orders shipped, by state', shown.orders, { count: shown.orders.toLocaleString() })}
                    </p>
                </div>
                <div className="hd-tabs" role="tablist" aria-label={t('Sales view')}>
                    <button type="button" role="tab" aria-selected={view === 'time'} onClick={onShowOverTime}>
                        {t('Over time')}
                    </button>
                    <button type="button" role="tab" aria-selected={view === 'map'} onClick={onShowByState}>
                        {t('By state')}
                    </button>
                </div>
            </div>
            <div className="hd-sales__body">
                {view === 'time' ? (
                    <SalesChart
                        values={shown.daily}
                        slots={shown.days_in_month}
                        format={value => money(value, false, shown.currency)}
                        xLabel={index => dayOfMonth(month, index).toLocaleDateString(dateLocale('en-US'), { month: 'short', day: 'numeric' })}
                        tipTitle={index => dayOfMonth(month, index).toLocaleDateString(dateLocale('en-US'), { weekday: 'short', month: 'short', day: 'numeric' })}
                    />
                ) : (
                    <OrdersMap states={shown.states} format={value => money(value, false, shown.currency)} />
                )}
            </div>
        </section>
    );
}
