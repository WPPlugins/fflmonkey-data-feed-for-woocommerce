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

import { useState } from 'react';
import { toast } from 'sonner';

import { t } from '../../../i18n/index';

const COPIED_FOR_MS = 1500;

/**
 * Copies a labelled value to the clipboard and remembers which label was copied last, for a moment.
 * A refused clipboard is reported in a toast.
 *
 * @returns The label copied last, or null, and the copy handler.
 */
export function useCopyToClipboard() {
    const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

    const copy = async (label: string, value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedLabel(label);
            setTimeout(() => setCopiedLabel(current => (current === label ? null : current)), COPIED_FOR_MS);
        } catch {
            toast.error(t('Copy failed. Select the value and copy manually.'));
        }
    };

    return {
        copiedLabel,
        copy: (label: string, value: string) => void copy(label, value),
    };
}
