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

import { useState, type FormEvent } from 'react';

import { t } from '../../i18n/index';

import type { WidgetKey } from './api';
import { parseOrigins, type WidgetKeyInput } from './widget-keys-model';

/**
 * The key form's fields, the origin check, and its submit.
 *
 * @param initial The key being edited, or null when minting.
 * @param onSubmit Called with the trimmed name and the parsed origins once they pass.
 * @returns The fields, their handlers, the origin error and the submit handler.
 */
export function useWidgetKeyForm(initial: WidgetKey | null, onSubmit: (input: WidgetKeyInput) => void | Promise<void>) {
    const [name, setName] = useState(initial?.name ?? '');
    const [originsText, setOriginsText] = useState(initial?.allowed_origins.join(', ') ?? '');
    const [originsError, setOriginsError] = useState<string | null>(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const trimmedName = name.trim();
        if (trimmedName.length === 0) return;

        const { origins, invalid } = parseOrigins(originsText);
        if (invalid) {
            setOriginsError(t('"{origin}" is not a valid origin. Use scheme://host[:port] with no path.', { origin: invalid }));
            return;
        }
        setOriginsError(null);
        void onSubmit({ name: trimmedName, allowed_origins: origins });
    };

    const changeOrigins = (text: string) => {
        setOriginsText(text);
        setOriginsError(null);
    };

    return { name, setName, originsText, originsError, changeOrigins, submit };
}
