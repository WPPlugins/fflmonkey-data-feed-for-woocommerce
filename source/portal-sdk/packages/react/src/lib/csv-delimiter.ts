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

/** Delimiters sniffed for, most likely first. Tab covers a paste out of a sheet. */
const CANDIDATE_DELIMITERS = [',', '\t', ';', '|'] as const;

/** A field delimiter the reader accepts. */
export type Delimiter = (typeof CANDIDATE_DELIMITERS)[number];

/**
 * Guesses the delimiter from the first record, counting only characters outside quotes.
 *
 * @param text The CSV text.
 * @returns The candidate with the most occurrences; the comma when none occurs.
 */
export function sniffDelimiter(text: string): Delimiter {
    const firstRecord = firstRecordSlice(text);
    let best: Delimiter = ',';
    let bestCount = 0;

    for (const candidate of CANDIDATE_DELIMITERS) {
        const count = countOutsideQuotes(firstRecord, candidate);

        if (count > bestCount) {
            best = candidate;
            bestCount = count;
        }
    }

    return best;
}

/**
 * How many times a delimiter occurs in a line outside double quotes.
 *
 * @param line One record's text.
 * @param delimiter The character to count.
 * @returns The count.
 */
function countOutsideQuotes(line: string, delimiter: Delimiter): number {
    let count = 0;
    let isQuoted = false;

    for (let position = 0; position < line.length; position++) {
        const character = line[position];

        if (character === '"') {
            isQuoted = !isQuoted;
            continue;
        }
        if (character === delimiter && !isQuoted) count++;
    }

    return count;
}

/**
 * The first record's worth of text, respecting quoted newlines.
 *
 * @param text The CSV text.
 * @returns Everything before the first unquoted line break, or the whole text when there is none.
 */
function firstRecordSlice(text: string): string {
    let isQuoted = false;

    for (let position = 0; position < text.length; position++) {
        const character = text[position];

        if (character === '"') {
            isQuoted = !isQuoted;
            continue;
        }
        if ((character === '\n' || character === '\r') && !isQuoted) return text.slice(0, position);
    }

    return text;
}
