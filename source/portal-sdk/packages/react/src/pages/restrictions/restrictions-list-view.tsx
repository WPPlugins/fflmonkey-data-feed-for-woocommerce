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

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import type { ProductRestriction } from './api';
import { restrictionPath } from './paths';
import type { RestrictionRowData } from './use-restrictions-page';
import { t } from '../../i18n/index';

type RestrictionsListProps = {
    rows: RestrictionRowData[];
    /** Rows drawn before the rules: the built-in "Out of stock everywhere" and "Not drop-shippable". */
    leadingRow?: ReactNode;
    onToggle: (rule: ProductRestriction) => void;
    onDelete: (rule: ProductRestriction) => void;
};

type RestrictionRowProps = {
    row: RestrictionRowData;
    onToggle: (rule: ProductRestriction) => void;
    onDelete: (rule: ProductRestriction) => void;
};

/** The exclusions as a table: name, what each leaves out, how many products, its switch, and the actions. */
export function RestrictionsList({ rows, leadingRow, onToggle, onDelete }: RestrictionsListProps) {
    return (
        <table className="table ex-list">
            <RestrictionsListHead />
            <tbody>
                {leadingRow}
                {rows.map(row => (
                    <RestrictionRow key={row.rule.id} row={row} onToggle={onToggle} onDelete={onDelete} />
                ))}
            </tbody>
        </table>
    );
}

/**
 * The exclusions table's header, the same while it loads.
 *
 * @returns The header row.
 */
export function RestrictionsListHead() {
    return (
        <thead>
            <tr>
                <th>{t('Name')}</th>
                <th>{t('Excludes')}</th>
                <th className="ex-num-col">{t('Products')}</th>
                <th className="ex-on-col">{t('On')}</th>
                <th className="ex-actions-col">
                    <span className="ex-sr">{t('Actions')}</span>
                </th>
            </tr>
        </thead>
    );
}

/** One exclusion; an only-show rule from the old editor is read-only and can only be deleted. */
function RestrictionRow({ row, onToggle, onDelete }: RestrictionRowProps) {
    const { rule } = row;

    return (
        <tr className={rule.disabled ? 'is-off' : undefined}>
            <td>
                {row.isOnlyShow ? (
                    <span className="ex-title">{row.name}</span>
                ) : (
                    <Link className="ex-title" to={restrictionPath(rule.id)}>
                        {row.name}
                    </Link>
                )}
                {rule.disabled && <span className="ex-tag">{t('Off')}</span>}
                {row.isOnlyShow && <span className="ex-tag">{t('Older rule')}</span>}
            </td>
            <td>{row.description}</td>
            <td className="ex-num-col">
                {row.countWords}
            </td>
            <td className="ex-on-col">
                {!row.isOnlyShow && (
                    <button
                        type="button"
                        role="switch"
                        className="pr-switch"
                        aria-checked={!rule.disabled}
                        aria-label={t('{name} on', { name: row.name })}
                        disabled={row.isSwitching}
                        onClick={() => onToggle(rule)}
                    />
                )}
            </td>
            <td className="ex-actions-col">
                {!row.isOnlyShow && (
                    <Link className="button" to={restrictionPath(rule.id)}>
                        {t('Edit')}
                    </Link>
                )}
                <button
                    type="button"
                    className="button button-danger"
                    disabled={row.isDeleting}
                    onClick={() => onDelete(rule)}
                >
                    {row.isDeleting ? t('Deleting…') : t('Delete')}
                </button>
            </td>
        </tr>
    );
}
