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

import { sniffDelimiter, type Delimiter } from './csv-delimiter';

/**
 * Removes a leading UTF-8 byte order mark.
 *
 * @param text The text as read from the file.
 * @returns The same text without its BOM.
 */
export function stripBom(text: string): string {
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * Parses CSV text into rows of cells: quoted fields, doubled quotes, CRLF, LF and CR terminators, and a BOM (RFC 4180).
 *
 * @param text The CSV text.
 * @param delimiter The field delimiter; sniffed from the first record when omitted.
 * @returns The rows; `[]` for empty input, and no extra row for a trailing newline.
 */
export function parseCsv(text: string, delimiter?: Delimiter): string[][] {
    const source = stripBom(text);

    if (source === '') return [];

    return new CsvReader(source, delimiter ?? sniffDelimiter(source)).read();
}

/** Walks the text once, one character at a time, keeping the current field, row and whether it is inside quotes. */
class CsvReader {
    private readonly source: string;
    private readonly delimiter: Delimiter;
    private readonly rows: string[][] = [];
    private row: string[] = [];
    private field = '';
    private isQuoted = false;
    private position = 0;

    /**
     * @param source The CSV text, BOM already removed.
     * @param delimiter The field delimiter.
     */
    constructor(source: string, delimiter: Delimiter) {
        this.source = source;
        this.delimiter = delimiter;
    }

    /**
     * Reads every row.
     *
     * @returns The rows, the last one included when the text does not end with a newline.
     */
    read(): string[][] {
        while (this.position < this.source.length) {
            if (this.isQuoted) {
                this.readQuotedCharacter();
                continue;
            }
            this.readCharacter();
        }

        if (this.field !== '' || this.row.length > 0) this.endRow();

        return this.rows;
    }

    /** Inside quotes: a doubled quote is one literal quote, a lone one closes the field. */
    private readQuotedCharacter(): void {
        const character = this.source[this.position];

        if (character !== '"') {
            this.field += character;
            this.position++;

            return;
        }

        if (this.source[this.position + 1] === '"') {
            this.field += '"';
            this.position += 2;

            return;
        }

        this.isQuoted = false;
        this.position++;
    }

    /** Outside quotes: an opening quote, the delimiter, a record terminator (CRLF counts once), or a plain character. */
    private readCharacter(): void {
        const character = this.source[this.position];

        if (character === '"' && this.field === '') {
            this.isQuoted = true;
            this.position++;

            return;
        }
        if (character === this.delimiter) {
            this.endField();
            this.position++;

            return;
        }
        if (character === '\r') {
            this.endRow();
            this.position += this.source[this.position + 1] === '\n' ? 2 : 1;

            return;
        }
        if (character === '\n') {
            this.endRow();
            this.position++;

            return;
        }

        this.field += character;
        this.position++;
    }

    /** Closes the current field into the row. */
    private endField(): void {
        this.row.push(this.field);
        this.field = '';
    }

    /** Closes the current field and the row. */
    private endRow(): void {
        this.endField();
        this.rows.push(this.row);
        this.row = [];
    }
}
