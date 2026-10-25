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

import { ModalShell } from '../../shared/modal-shell';
import type { CsvImportOutcome, CsvOutcomeRow } from './api';
import { t, tNodes } from '../../i18n/index';

type CsvResultModalViewProps = {
    outcome: CsvImportOutcome;
    failedRows: CsvOutcomeRow[];
    onClose: () => void;
};

/**
 * The CSV import's result: the counts, and each failed row with its reason.
 *
 * @param props The outcome, its failed rows, and what closing does.
 * @returns The modal.
 */
export function CsvResultModalView({ outcome, failedRows, onClose }: CsvResultModalViewProps) {
    return (
        <ModalShell title={t('CSV import results')} onClose={onClose} wide>
            <p style={{ fontSize: 14, marginBottom: 12 }}>
                {tNodes('{imported} rows imported, {failed} failed.', { imported: <strong>{outcome.imported}</strong>, failed: <strong>{outcome.failed}</strong> })}
            </p>
            {failedRows.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--ffl-dim)' }}>{t('No failures.')}</p>
            ) : (
                <>
                    <h4 style={{ marginTop: 12, marginBottom: 8 }}>{t('Failed rows')}</h4>
                    <table className="table">
                        <thead>
                            <tr>
                                <th style={{ width: 80 }}>{t('Row #')}</th>
                                <th>{t('UPC')}</th>
                                <th>{t('Error')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {failedRows.map(row => (
                                <tr key={row.row_number}>
                                    <td>{row.row_number}</td>
                                    <td>
                                        <span style={{ fontFamily: 'monospace', fontSize: 12 }}>
                                            {row.upc}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ color: 'var(--ffl-error)', fontSize: 13 }}>
                                            {row.error}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}
            <div className="form-actions" style={{ marginTop: 16 }}>
                <button type="button" className="button button-primary" onClick={onClose}>
                    {t('Close')}
                </button>
            </div>
        </ModalShell>
    );
}
