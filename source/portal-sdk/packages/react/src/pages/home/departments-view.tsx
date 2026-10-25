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

import type { FocusEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';

import type { DepartmentRow, DepartmentsSummary } from './departments-model';
import { money } from './sales';
import { Tooltip, type Tip } from './tooltip';
import { t, tn } from '../../i18n/index';

type DepartmentsViewProps = {
    summary: DepartmentsSummary;
    period: string;
    total: number;
    currency: string;
    tip: Tip;
    onShow: (row: DepartmentRow, event: PointerEvent | FocusEvent) => void;
    onHide: () => void;
};

/** What each department sold, its margin and whether it is growing, one line each. */
export function DepartmentsView({ summary, period, total, currency, tip, onShow, onHide }: DepartmentsViewProps) {
    const { rows, largestSales, insight } = summary;

    return (
        <section className="hd-card">
            <div className="hd-card__head">
                <div>
                    <h4>{t('Sales by department')}</h4>
                    <p>
                        {tn('{period}, {amount} across {count} department', '{period}, {amount} across {count} departments', rows.length, { period, amount: money(total, false, currency) })}
                    </p>
                </div>
            </div>
            {rows.length === 0 ? (
                <p className="hd-muted">{t('Nothing sold yet this month.')}</p>
            ) : (
                <>
                    <div className="hd-dept hd-dept--head">
                        <span>{t('Department')}</span>
                        <span>{t('Sales')}</span>
                        <span className="r">{t('Margin')}</span>
                        <span className="r">{t('vs prev.')}</span>
                    </div>
                    {rows.map(row => {
                        const { department, margin, change } = row;
                        const show = (event: PointerEvent | FocusEvent) => onShow(row, event);

                        return (
                            <div
                                key={department.name}
                                className="hd-dept"
                                tabIndex={0}
                                onPointerMove={show}
                                onFocus={show}
                                onPointerLeave={onHide}
                                onBlur={onHide}
                            >
                                <span className="hd-dept__name">{department.name}</span>
                                <span className="hd-dept__track">
                                    <i style={{ width: `calc((100% - 70px) * ${(department.sales / largestSales).toFixed(4)})` }} />
                                    <em>{money(department.sales, false, currency)}</em>
                                </span>
                                <span className="hd-dept__margin r">
                                    {margin === null ? (
                                        <span className="hd-muted" title={t('No cost on file for these products')}>
                                            {t('Not known')}
                                        </span>
                                    ) : (
                                        <>
                                            <span className="hd-meter">
                                                <i style={{ width: `${Math.min(100, Math.max(0, (margin / 40) * 100))}%` }} />
                                            </span>
                                            <b>{margin}%</b>
                                        </>
                                    )}
                                </span>
                                <span className="hd-dept__chg r">
                                    {change === null ? (
                                        <span className="hd-muted">{t('None')}</span>
                                    ) : (
                                        <>
                                            <span className={change >= 0 ? 'hd-up' : 'hd-down'} aria-hidden="true">
                                                {change >= 0 ? '▲ ' : '▼ '}
                                            </span>
                                            {change >= 0 ? '+' : '−'}
                                            {Math.abs(change)}%
                                        </>
                                    )}
                                </span>
                            </div>
                        );
                    })}
                    {insight && (
                        <div className="hd-insight">
                            <span className="hd-insight__ic" aria-hidden="true">
                                $
                            </span>
                            <span>
                                <b>{t('{department} keeps the most per sale', { department: insight.name })}</b>: {t('{margin}% against {average}% on average.', { margin: insight.margin ?? '', average: insight.average ?? '' })}{' '}
                                <Link to="/data-feed/pricing-rules">{t('Review your pricing →')}</Link>
                            </span>
                        </div>
                    )}
                </>
            )}
            <Tooltip tip={tip} />
        </section>
    );
}
