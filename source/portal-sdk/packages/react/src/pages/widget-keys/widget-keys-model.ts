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

import { msg, t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';
import type { ConfirmOptions } from '../../shared/confirm-dialog';

import type { WidgetKey } from './api';

/** What the form sends: a name and the origins the key answers. */
export type WidgetKeyInput = { name: string; allowed_origins: string[] };

/** Each key status in the merchant's words. */
const STATUS_LABEL: Record<WidgetKey['status'], string> = {
    active: msg('active'),
    revoked: msg('revoked'),
};

/** An origin is `scheme://host[:port]` with no path. */
const ORIGIN_PATTERN = /^https?:\/\/[a-zA-Z0-9.\-]+(:\d{1,5})?$/;

/**
 * Splits a comma-separated list into origins and names the first that is not one.
 *
 * @param text The field's value.
 * @returns The trimmed origins, and the first invalid entry if any.
 */
export function parseOrigins(text: string): { origins: string[]; invalid: string | undefined } {
    const origins = text
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);
    const invalid = origins.find(origin => !ORIGIN_PATTERN.test(origin));

    return { origins, invalid };
}

/**
 * A long key shortened to its head and tail; a short one is shown in full.
 *
 * @param value The key.
 * @returns The key as the table shows it.
 */
export function abbreviateKey(value: string): string {
    return value.length <= 18 ? value : `${value.slice(0, 12)}…${value.slice(-4)}`;
}

/**
 * A key's status in the merchant's words.
 *
 * @param status The key's status.
 * @returns The label; an unknown status as it came.
 */
export function statusLabel(status: WidgetKey['status']): string {
    return status in STATUS_LABEL ? t(STATUS_LABEL[status]) : String(status);
}

/**
 * What a refused request says.
 *
 * @param error What the request threw.
 * @param fallback The message when the answer carries none.
 * @returns The message to show.
 */
export function failureMessage(error: unknown, fallback: string): string {
    return explainFailure(error, fallback);
}

/**
 * The question asked before revoking a key.
 *
 * @param key The key to revoke.
 * @returns The confirmation to ask.
 */
export function revokeQuestion(key: WidgetKey): ConfirmOptions {
    return {
        title: t('Revoke "{name}"?', { name: key.name }),
        body: t('Existing widgets stop working immediately.'),
        confirmLabel: t('Revoke'),
        destructive: true,
    };
}

/**
 * The question asked before hard-deleting a key.
 *
 * @param key The key to delete.
 * @returns The confirmation to ask.
 */
export function deleteQuestion(key: WidgetKey): ConfirmOptions {
    return {
        title: t('Hard-delete "{name}"?', { name: key.name }),
        body: t('This removes the audit row too.'),
        confirmLabel: t('Delete'),
        destructive: true,
    };
}
