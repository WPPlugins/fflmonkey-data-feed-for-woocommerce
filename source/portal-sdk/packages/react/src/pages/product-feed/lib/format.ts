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

import { dateLocale, t, tn } from '../../../i18n/index';

/**
 * A stored money string with its dollar sign, or "None".
 *
 * @param value The amount as stored, or null.
 * @returns `$12.34`, or "None".
 */
export function money(value: string | null): string {
    return value !== null ? `$${value}` : t('None');
}

/**
 * How long ago a source was last seen, in the short form: "2h ago", "3d ago", a date past a month.
 *
 * @param isoTimestamp When it was seen, or null.
 * @returns The words, or "Not known" when there is no timestamp or it cannot be read.
 */
export function formatSeen(isoTimestamp: string | null): string {
    if (!isoTimestamp) return t('Not known');
    const date = new Date(isoTimestamp);
    if (Number.isNaN(date.getTime())) return t('Not known');
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return t('just now');
    if (seconds < 3600) return t('{minutes}m ago', { minutes: Math.floor(seconds / 60) });
    if (seconds < 86_400) return t('{hours}h ago', { hours: Math.floor(seconds / 3600) });
    if (seconds < 30 * 86_400) return t('{days}d ago', { days: Math.floor(seconds / 86_400) });

    return date.toLocaleDateString(dateLocale());
}

/**
 * When a price was worked out, in words: "just now", "5 minutes ago", "on 1/2/2026" past a month.
 *
 * @param isoTimestamp When it was computed.
 * @returns The words, or "recently" when the timestamp cannot be read.
 */
export function formatWhen(isoTimestamp: string): string {
    const date = new Date(isoTimestamp);
    if (Number.isNaN(date.getTime())) return t('recently');
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return t('just now');
    if (seconds < 3600) return tn('{count} minutes ago', '{count} minutes ago', Math.floor(seconds / 60));
    if (seconds < 86_400) return tn('{count} hours ago', '{count} hours ago', Math.floor(seconds / 3600));
    if (seconds < 30 * 86_400) return tn('{count} days ago', '{count} days ago', Math.floor(seconds / 86_400));

    return t('on {date}', { date: date.toLocaleDateString(dateLocale()) });
}
