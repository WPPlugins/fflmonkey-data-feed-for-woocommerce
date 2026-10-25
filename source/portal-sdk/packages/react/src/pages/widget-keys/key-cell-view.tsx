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

import { t } from '../../i18n/index';

type KeyCellViewProps = {
    shortValue: string;
    hasCopied: boolean;
    onCopy: () => Promise<void>;
};

/**
 * The key, shortened, beside a Copy button.
 *
 * @param props The key as shown, whether "Copied" is showing, and the copy handler.
 * @returns The cell's content.
 */
export function KeyCellView({ shortValue, hasCopied, onCopy }: KeyCellViewProps) {
    return (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{shortValue}</span>
            <button
                type="button"
                className="button-secondary"
                onClick={onCopy}
                style={{ fontSize: 11, padding: '2px 8px', minHeight: 'auto' }}
            >
                {hasCopied ? t('Copied') : t('Copy')}
            </button>
        </div>
    );
}
