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

import { t, tn } from '../i18n/index';

/* Times a merchant reads in a sentence. Every function takes a time that exists: a missing one is the caller's to say. */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * How long since a time, as a length: "4 minutes", "3 hours", "2 days".
 *
 * @param isoTime The time, ISO 8601.
 * @param now The clock, in milliseconds.
 * @returns The length, never less than one minute.
 */
export function elapsed(isoTime: string, now: number = Date.now()): string {
    const milliseconds = Math.max(0, now - Date.parse(isoTime));

    if (milliseconds < HOUR) {
        const minutes = Math.max(1, Math.floor(milliseconds / MINUTE));

        return tn('{count} minute', '{count} minutes', minutes);
    }

    if (milliseconds < DAY) {
        const hours = Math.floor(milliseconds / HOUR);

        return tn('{count} hour', '{count} hours', hours);
    }

    const days = Math.floor(milliseconds / DAY);

    return tn('{count} day', '{count} days', days);
}

/**
 * How long ago a time was: "just now" under a minute, otherwise "4 minutes ago".
 *
 * @param isoTime The time, ISO 8601.
 * @param now The clock, in milliseconds.
 * @returns The phrase.
 */
export function timeAgo(isoTime: string, now: number = Date.now()): string {
    return now - Date.parse(isoTime) < MINUTE ? t('just now') : t('{time} ago', { time: elapsed(isoTime, now) });
}

/**
 * A calendar day in words: "Oct 7".
 *
 * @param isoTime The time, ISO 8601.
 * @returns The day, in US English.
 */
export function dayOf(isoTime: string): string {
    return new Date(isoTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Whole hours since a time.
 *
 * @param isoTime The time, ISO 8601.
 * @param now The clock, in milliseconds.
 * @returns The hours, never negative.
 */
export function hoursSince(isoTime: string, now: number = Date.now()): number {
    return Math.floor(Math.max(0, now - Date.parse(isoTime)) / HOUR);
}
