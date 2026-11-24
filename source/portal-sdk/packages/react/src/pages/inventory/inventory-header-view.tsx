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

import type { ChangeEvent, Ref } from 'react';

import { t, tn } from '../../i18n/index';

type InventoryHeaderViewProps = {
    fileInputRef: Ref<HTMLInputElement>;
    isImporting: boolean;
    isExporting: boolean;
    onCsvSelected: (event: ChangeEvent<HTMLInputElement>) => void;
    onPickCsv: () => void;
    onExportCsv: () => void;
    /** How many rows are ticked in the grid. */
    selectedCount: number;
    isDeletingSelected: boolean;
    onDeleteSelected: () => void;
};

/**
 * The page header: the title, the hidden CSV picker, Delete for the ticked rows, and Import and Export.
 *
 * @param props The picker's ref, what is in flight, how many rows are ticked, and what each button does.
 * @returns The header.
 */
export function InventoryHeaderView({
    fileInputRef,
    isImporting,
    isExporting,
    onCsvSelected,
    onPickCsv,
    onExportCsv,
    selectedCount,
    isDeletingSelected,
    onDeleteSelected,
}: InventoryHeaderViewProps) {
    return (
        <div className="content-header">
            <h3>{t('In-house inventory')}</h3>
            <div className="content-header__actions">
                {selectedCount > 0 && (
                    <button type="button" className="button inv-delete-selected" onClick={onDeleteSelected} disabled={isDeletingSelected}>
                        {isDeletingSelected ? t('Deleting…') : tn('Delete {count} row', 'Delete {count} rows', selectedCount)}
                    </button>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="text/csv,.csv"
                    onChange={onCsvSelected}
                    style={{ display: 'none' }}
                />
                <button
                    type="button"
                    className="button"
                    onClick={onPickCsv}
                    disabled={isImporting}
                >
                    {isImporting ? t('Importing…') : t('Import CSV')}
                </button>
                <button type="button" className="button" onClick={onExportCsv} disabled={isExporting}>
                    {isExporting ? t('Exporting…') : t('Export CSV')}
                </button>
            </div>
        </div>
    );
}
