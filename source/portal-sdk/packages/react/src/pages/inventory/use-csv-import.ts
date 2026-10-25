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

import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { useImportInventoryCsvMutation, type CsvImportOutcome } from './api';
import { requestErrorMessage } from './inventory-model';
import { t } from '../../i18n/index';

/** The CSV import as the page runs it. */
export type CsvImport = ReturnType<typeof useCsvImport>;

/**
 * The CSV import: the hidden file picker, the upload, and the per-row result.
 *
 * @returns The picker's ref, whether an upload is out, the last result, and the handlers.
 */
export function useCsvImport() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importCsv, importState] = useImportInventoryCsvMutation();
    const [result, setResult] = useState<CsvImportOutcome | null>(null);

    const onFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';

        if (!file) return;

        try {
            const outcome = await importCsv({ file }).unwrap();
            setResult(outcome);
            toast.success(t('CSV import complete: {imported} imported, {failed} failed', { imported: outcome.imported, failed: outcome.failed }));
        } catch (refusal) {
            toast.error(requestErrorMessage(refusal, 'CSV import failed'));
        }
    };

    return {
        fileInputRef,
        isImporting: importState.isLoading,
        result,
        failedRows: result ? result.rows.filter(row => row.status === 'failed') : [],
        pick: () => fileInputRef.current?.click(),
        onFileSelected,
        dismissResult: () => setResult(null),
    };
}
