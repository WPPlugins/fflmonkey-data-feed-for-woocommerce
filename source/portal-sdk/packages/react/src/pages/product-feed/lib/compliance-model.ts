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

import type { ComplianceDetailState, ComplianceLine, ProductDetailPayload, ProductFeedRow } from '../api';
import { backendWording } from '../../../i18n/backend-wording';

/** How a row's compliance line is coloured: red while any state prohibits, amber while all only ask. */
export type ComplianceSeverity = 'prohibited' | 'review';

/** A product page's compliance part: the short lines, the note, and each state's law. */
export type ComplianceSection = {
    lines: { verdict: ComplianceLine['verdict']; head: string; rest: string }[];
    note: string | null;
    laws: { state: string; law: string }[];
};

/**
 * The row's line and its colour, or null when nothing restricts the product.
 *
 * @param row The Product feed row.
 * @returns The line and severity.
 */
export function rowCompliance(row: ProductFeedRow): { line: string; severity: ComplianceSeverity } | null {
    if (!row.compliance_line) return null;

    const severity = (row.compliance ?? []).some(state => state.verdict === 'prohibited') ? 'prohibited' : 'review';

    return { line: row.compliance_line, severity };
}

/**
 * Splits a line at its first colon, so the verdict and states can be drawn bold.
 *
 * @param line "Prohibited in CA, CO: holds 17 rounds, more than these states allow."
 * @returns The head up to and with the colon, and the rest.
 */
export function splitComplianceLine(line: string): { head: string; rest: string } {
    const colon = line.indexOf(': ');

    if (colon < 0) return { head: '', rest: line };

    return { head: line.slice(0, colon + 1), rest: line.slice(colon + 2) };
}

/**
 * A line's head in the screens' language; its reason is the state's law, in the backend's English.
 *
 * @param line The whole line.
 * @returns The head and the reason.
 */
function localisedLine(line: string): { head: string; rest: string } {
    const { head, rest } = splitComplianceLine(line);

    return { head: head === '' ? '' : `${backendWording(head.slice(0, -1))}:`, rest };
}

/**
 * The product page's compliance part, or null when nothing restricts the product.
 *
 * @param data The product answer.
 * @returns The section.
 */
export function complianceSection(data: Pick<ProductDetailPayload, 'compliance' | 'compliance_lines' | 'compliance_note'>): ComplianceSection | null {
    const lines = data.compliance_lines ?? [];

    if (lines.length === 0) return null;

    return {
        lines: lines.map(line => ({ verdict: line.verdict, ...localisedLine(line.line) })),
        note: data.compliance_note ? backendWording(data.compliance_note) : null,
        laws: (data.compliance ?? []).filter((state: ComplianceDetailState) => state.law !== '').map(state => ({ state: state.state, law: state.law })),
    };
}
