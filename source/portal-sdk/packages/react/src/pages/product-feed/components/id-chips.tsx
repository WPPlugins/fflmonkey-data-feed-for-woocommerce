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

import { Check, Copy } from 'lucide-react';

import { t } from '../../../i18n/index';
import { useCopyToClipboard } from '../hooks/use-copy-to-clipboard';
import type { IdentityChip } from '../lib/product-detail-model';

/**
 * The identifier chips, each copied with one click, and one live region for the set that announces the copy.
 * A chip with no value is plain text, not a button.
 *
 * @param props The chips to show.
 * @returns The chips' markup.
 */
export function IdChips({ chips }: { chips: IdentityChip[] }) {
    const clipboard = useCopyToClipboard();

    return (
        <div className="pf-detail-chips">
            {chips.map(({ label, value }) =>
                value === null ? (
                    <span className="pf-detail-chip" key={label}>
                        <span className="pf-detail-chip-label">{label}</span>
                        <span className="pf-detail-chip-value">{t('None')}</span>
                    </span>
                ) : (
                    <IdChip
                        key={label}
                        label={label}
                        value={value}
                        isCopied={clipboard.copiedLabel === label}
                        onCopy={() => clipboard.copy(label, value)}
                    />
                )
            )}

            <span className="pf-sr-only" role="status" aria-live="polite">
                {clipboard.copiedLabel ? t('{label} copied', { label: clipboard.copiedLabel }) : ''}
            </span>
        </div>
    );
}

type IdChipProps = {
    label: string;
    value: string;
    isCopied: boolean;
    onCopy: () => void;
};

/**
 * One chip: the whole chip is the copy button, and the icon swaps to a tick while the copy is fresh.
 *
 * @param props The label, the value, whether it was just copied, and the copy callback.
 * @returns The chip's markup.
 */
function IdChip({ label, value, isCopied, onCopy }: IdChipProps) {
    return (
        <button
            type="button"
            className={`pf-detail-chip pf-detail-chip-copy${isCopied ? ' is-copied' : ''}`}
            onClick={onCopy}
            aria-label={t('Copy {label} {value}', { label, value })}
        >
            <span className="pf-detail-chip-label">{label}</span>
            <span className="pf-detail-chip-value">{value}</span>
            {isCopied ? (
                <Check className="pf-detail-chip-icon" size={13} aria-hidden="true" />
            ) : (
                <Copy className="pf-detail-chip-icon" size={13} aria-hidden="true" />
            )}
        </button>
    );
}
