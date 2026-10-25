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

import { Link } from 'react-router-dom';

import { DepartmentsBulkView } from './departments/departments-bulk-view';
import { DepartmentsView } from './departments/departments-view';
import { OutOfStockTile } from './departments/out-of-stock-tile-view';
import { NEW_RESTRICTION_PATH } from './paths';
import { RestrictionsListSkeletonView } from './restrictions-list-skeleton-view';
import { RestrictionsList } from './restrictions-list-view';
import { RuleModal } from './rule-modal/rule-modal';
import { useRestrictionsPage } from './use-restrictions-page';
import { t, tn, tNodes } from '../../i18n/index';

type RestrictionsProps = {
    /** True on the address of a new exclusion, which opens the modal. */
    isCreating?: boolean;
};

/** What the store does not sell: the department switches, then the advanced exclusions in words, each made or changed in a modal. */
export function Restrictions({ isCreating = false }: RestrictionsProps) {
    const page = useRestrictionsPage(isCreating);

    return (
        <div className="content-wrapper ex-page">
            <div className="content-header ex-head">
                <h3>{t('Exclusions')}</h3>
                {page.counts && (
                    <span className="ex-head__fact">
                        {page.counts.catalog_total > 0
                            ? tNodes('{count} of {total} products go to your store', {
                                count: <strong>{page.counts.store_total.toLocaleString('en-US')}</strong>,
                                total: page.counts.catalog_total.toLocaleString('en-US'),
                            })
                            : tNodes('{count} products go to your store', { count: <strong>{page.counts.store_total.toLocaleString('en-US')}</strong> })}
                    </span>
                )}
            </div>

            {!page.isError && (
                <p className="ex-jump">
                    <span className="ex-jump__facts">
                        {page.isLoading ? (
                            <span className="cs-shimmer ex-skeleton-facts" aria-hidden="true" />
                        ) : page.advanced.total === 0 ? (
                            t('No advanced exclusions yet')
                        ) : (
                            <>
                                <b>{tn('{count} advanced exclusion', '{count} advanced exclusions', page.advanced.total)}</b>
                                {page.advanced.on < page.advanced.total && tn(', {count} on', ', {count} on', page.advanced.on)}
                            </>
                        )}
                    </span>
                    <Link className="button" to={NEW_RESTRICTION_PATH}>
                        {t('+ Add exclusion')}
                    </Link>
                </p>
            )}

            <div className="ex-intro">
                <p className="ex-intro__words">{t('Everything your distributors have in stock goes to your store, except what you turn off.')}</p>
                <div className="ex-section__actions">
                    {page.departments.isDirty && (
                        <button
                            type="button"
                            className="button-primary"
                            onClick={() => void page.departments.save()}
                            disabled={page.departments.isSaving}
                        >
                            {page.departments.isSaving ? t('Saving…') : t('Save changes')}
                        </button>
                    )}
                    <DepartmentsBulkView switches={page.departments} />
                </div>
            </div>

            <section className="ex-section ex-section--departments">
                <DepartmentsView
                    switches={page.departments}
                    hasBulkLinks={false}
                    leadingTile={<OutOfStockTile keep={page.keepOutOfStock} count={page.counts?.out_of_stock_total} />}
                />
            </section>

            <section className="ex-section">
                <div className="ex-section__head">
                    <div>
                        <h4>{t('Advanced exclusions')}</h4>
                        <p>{t('Rules for what the departments cannot say: a brand, low stock in one category, a cost, a list of codes. A product that matches any rule stays out.')}</p>
                    </div>
                    <Link className="button" to={NEW_RESTRICTION_PATH}>
                        {t('+ Add exclusion')}
                    </Link>
                </div>

                {page.isLoading && <RestrictionsListSkeletonView />}

                {page.isError && (
                    <div className="notice notice-error">
                        <p>{t('Could not load your exclusions: {error}', { error: page.errorMessage })}</p>
                    </div>
                )}

                {page.isEmpty && <p className="ex-dim">{t('No advanced exclusions. Everything the departments above leave on comes in.')}</p>}

                {page.rows.length > 0 && <RestrictionsList rows={page.rows} onToggle={page.toggle} onDelete={page.remove} />}
            </section>

            {page.rule.isOpen && (
                <RuleModal key={page.rule.editing?.id ?? 'new'} editing={page.rule.editing} onClose={page.rule.close} onDirtyChange={page.onRuleDirtyChange} />
            )}
        </div>
    );
}
