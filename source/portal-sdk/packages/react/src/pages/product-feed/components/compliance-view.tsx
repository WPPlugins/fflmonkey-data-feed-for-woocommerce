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

import { t } from '../../../i18n/index';
import type { ComplianceSection, ComplianceSeverity } from '../lib/compliance-model';
import { backendWording } from '../../../i18n/backend-wording';

/** The alert triangle beside a compliance line. */
export function ComplianceIcon() {
    return (
        <svg className="pf-compliance-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </svg>
    );
}

/**
 * A row's compliance line under the product's title.
 *
 * @param props The line and its severity.
 * @returns The line's markup.
 */
export function RowComplianceLineView({ compliance }: { compliance: { line: string; severity: ComplianceSeverity } }) {
    return (
        <div className={`pf-compliance is-${compliance.severity}`}>
            <ComplianceIcon />
            <span>{backendWording(compliance.line)}</span>
        </div>
    );
}

/**
 * The product page's Compliance part: the short lines, the note, and the law folded under "Show the law".
 *
 * @param props The section.
 * @returns The part's markup.
 */
export function ComplianceSectionView({ section }: { section: ComplianceSection }) {
    return (
        <>
            <h3 className="pf-detail-bare-title">{t('Compliance')}</h3>
            <div className="pf-compliance-lines">
                {section.lines.map(line => (
                    <p key={line.head + line.rest} className="pf-compliance-line">
                        {line.head !== '' && <strong className={`pf-compliance-verdict is-${line.verdict}`}>{line.head}</strong>}
                        {line.head !== '' ? ' ' : ''}
                        {line.rest}
                    </p>
                ))}
            </div>
            {section.note && <p className="pf-compliance-note">{section.note}</p>}
            {section.laws.length > 0 && (
                <details className="pf-compliance-law">
                    <summary>{t('Show the law')}</summary>
                    <table className="table pf-compliance-law-table">
                        <tbody>
                            {section.laws.map(law => (
                                <tr key={law.state}>
                                    <td className="pf-compliance-law-state">{law.state}</td>
                                    <td>{law.law}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </details>
            )}
        </>
    );
}
