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

import { InventorySkeletonView } from './inventory-skeleton-view';
import { InventoryFailedView, InventoryView } from './inventory-view';
import { useInventoryPage } from './use-inventory-page';

/**
 * In-house inventory: the merchant's own stock in a spreadsheet, with CSV import and export and FastBound.
 *
 * @returns The page in whichever state the inventory is in.
 */
export function Inventory() {
    const page = useInventoryPage();

    if (page.isLoading) {
        return <InventorySkeletonView pageBox={page.pageBox} />;
    }

    if (page.isError || !page.data) {
        return <InventoryFailedView message={page.loadFailure} />;
    }

    return (
        <InventoryView
            data={page.data}
            rows={page.rows}
            pageBox={page.pageBox}
            gridBox={page.gridBox}
            columns={page.columns}
            localeText={page.localeText}
            fastBound={page.fastBound}
            fastBoundDialog={page.fastBoundDialog}
            isFastBoundOfferable={page.isFastBoundOfferable}
            managedFastBoundRows={page.managedFastBoundRows}
            csvImport={page.csvImport}
            csvExport={page.csvExport}
            newRows={page.newRows}
            apiKeysLink={page.apiKeysLink}
            typedUpcs={page.typedUpcs}
            onCellChange={page.saveCell}
            onEditingStopped={page.editingStopped}
            selection={page.selection}
        />
    );
}
