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

import { t } from '../../i18n/index';

type DoorActionsProps = {
    children?: ReactNode;
    onCancel: () => void;
    cancelLabel?: string;
};

/**
 * The dialog's button row: Cancel first, then whatever the outcome offers.
 *
 * @param props The cancel handler, its label, and the outcome's own buttons.
 * @returns The button row.
 */
export function DoorActions({ children, onCancel, cancelLabel = t('Cancel') }: DoorActionsProps) {
    return (
        <div className="confirm-dialog-actions">
            <button type="button" className="button" onClick={onCancel}>{cancelLabel}</button>
            {children}
        </div>
    );
}
