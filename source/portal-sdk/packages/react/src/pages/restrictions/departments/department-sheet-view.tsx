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

import type { Department, DepartmentKind } from '../api';
import { Icon } from '../../category-mappings/icons';
import type { SellState } from './departments-model';
import type { DepartmentSheet } from './use-department-sheet';
import { t } from '../../../i18n/index';

/**
 * A department's side sheet: its kinds and their sub-kinds with a box each, a search, and Cancel and Save.
 *
 * @param props The sheet.
 * @returns The sheet over the dimmed page, or nothing while it is closed.
 */
export function DepartmentSheetView({ sheet }: { sheet: DepartmentSheet }) {
    if (sheet.department === null) return null;

    return (
        <div className={'dp-sheet' + (sheet.isClosing ? ' is-closing' : '')} onKeyDown={sheet.onKeyDown}>
            <div className="dp-sheet__backdrop" aria-hidden="true" {...sheet.backdrop} />
            <aside className="dp-sheet__panel" role="dialog" aria-modal="true" aria-labelledby={sheet.titleId} ref={sheet.panelRef}>
                <SheetHead sheet={sheet} department={sheet.department} />
                <SheetBody sheet={sheet} />
                <div className="dp-sheet__foot">
                    <button type="button" className="dp-sheet__more" onClick={sheet.turnAllOn}>
                        {t('Turn all on')}
                    </button>
                    <span className="dp-sheet__grow" />
                    <button type="button" className="button" onClick={sheet.close}>
                        {t('Cancel')}
                    </button>
                    <button type="button" className="button button-primary" onClick={() => void sheet.save()} disabled={sheet.isSaving}>
                        {sheet.isSaving ? t('Saving…') : t('Save')}
                    </button>
                </div>
            </aside>
        </div>
    );
}

/**
 * The sheet's title, its line, the close button and the search.
 *
 * @param props The sheet and its department.
 * @returns The head.
 */
function SheetHead({ sheet, department }: { sheet: DepartmentSheet; department: Department }) {
    return (
        <>
            <div className="dp-sheet__head">
                <div>
                    <h3 id={sheet.titleId}>{department.name}</h3>
                    <p>{t('Choose what your store sells in it.')}</p>
                </div>
                <button type="button" className="dp-sheet__close" aria-label={t('Close')} onClick={sheet.close}>
                    ×
                </button>
            </div>
            <label className="dp-sheet__search">
                <Icon name="search" />
                <input
                    type="search"
                    value={sheet.query}
                    placeholder={t('Search kinds')}
                    aria-label={t('Search kinds')}
                    onChange={event => sheet.setQuery(event.currentTarget.value)}
                    autoFocus
                />
            </label>
        </>
    );
}

/**
 * The sections: the department's kinds, then each kind's sub-kinds; a line when the search finds nothing.
 *
 * @param props The sheet.
 * @returns The scrolling body.
 */
function SheetBody({ sheet }: { sheet: DepartmentSheet }) {
    return (
        <div className="dp-sheet__body">
            {sheet.sections.map(section => (
                <section key={section.key}>
                    <h4>{section.title}</h4>
                    <ul className="dp-sheet__list">
                        {section.rows.map(row => (
                            <SheetRow key={row.id} row={row} state={sheet.rowState(section, row)} onChange={isOn => sheet.setRow(section, row, isOn)} />
                        ))}
                    </ul>
                    {section.hiddenCount > 0 && (
                        <button type="button" className="dp-sheet__more" onClick={() => sheet.showAll(section.key)}>
                            {t('Show {count} more', { count: section.hiddenCount })}
                        </button>
                    )}
                </section>
            ))}
            {sheet.sections.length === 0 && <p className="dp-sheet__empty">{t('No kind matches “{query}”.', { query: sheet.query.trim() })}</p>}
        </div>
    );
}

/**
 * One kind or sub-kind: its box, its name and its products. A box for a kind partly sold shows a dash.
 *
 * @param props The row, whether it is sold, and what a tick does.
 * @returns The row.
 */
function SheetRow({ row, state, onChange }: { row: DepartmentKind; state: SellState; onChange: (isOn: boolean) => void }) {
    return (
        <li>
            <label>
                <input
                    type="checkbox"
                    checked={state === 'on'}
                    ref={input => {
                        if (input) input.indeterminate = state === 'mixed';
                    }}
                    onChange={event => onChange(event.currentTarget.checked)}
                />
                <span>{row.name}</span>
                <small>{row.product_count.toLocaleString('en-US')}</small>
            </label>
        </li>
    );
}
