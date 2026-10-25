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

import type { CodeMatchResult } from './api';

/** The most codes one match-codes call resolves. */
export const MATCH_CHUNK = 2000;

/** What a pasted list came to. */
export type Resolved = {
    /** UPCs of the products the codes found, each once. */
    upcs: string[];
    /** Codes that name no product in the catalogue. */
    missing: string[];
    /** Codes that found a product with no UPC, which a UPC list cannot carry. */
    noUpc: string[];
};

/**
 * A match result with nothing in it, to merge chunked answers into.
 *
 * @returns An empty result.
 */
export function emptyMatchResult(): CodeMatchResult {
    return {
        upcs: { matched: 0, unmatched: [], truncated: false, products: {} },
        skus: { matched: 0, unmatched: [], truncated: false, products: {} },
    };
}

/**
 * Turns a pasted list of codes, UPCs and distributor SKUs alike, into the UPCs of the products they name.
 *
 * @param codes The codes as pasted.
 * @param result What the server found each code to be.
 * @returns The UPCs found, the codes that found nothing, and the codes whose product has no UPC.
 */
export function resolveCodes(codes: string[], result: CodeMatchResult): Resolved {
    const upcs: string[] = [];
    const seen = new Set<string>();
    const missing: string[] = [];
    const noUpc: string[] = [];

    for (const code of codes) {
        const asUpc = result.upcs.products[code];
        const asSku = result.skus.products[code];
        const upc = asUpc ? (asUpc.upc ?? code) : (asSku?.upc ?? null);

        if (!asUpc && !asSku) {
            missing.push(code);
            continue;
        }
        if (!upc) {
            noUpc.push(code);
            continue;
        }
        if (seen.has(upc)) continue;

        seen.add(upc);
        upcs.push(upc);
    }

    return { upcs, missing, noUpc };
}

/**
 * Splits a paste into codes. Newline, comma and semicolon separate codes; a tab separates columns, and the first column is the code.
 *
 * @param text The paste.
 * @returns The codes, each once.
 */
export function parseCodes(text: string): string[] {
    const seen = new Set<string>();
    const codes: string[] = [];

    for (const line of text.split(/[\n\r,;]+/)) {
        const trimmed = line.trim();
        if (trimmed === '') continue;

        const columns = trimmed.split('\t').map(column => column.trim()).filter(column => column !== '');
        const code = columns[0] ?? trimmed;
        if (code !== '' && !seen.has(code)) {
            seen.add(code);
            codes.push(code);
        }
    }

    return codes;
}
