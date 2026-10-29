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

/**
 * A distributor's truck bringing boxes to the store. Decoration only.
 *
 * @returns The drawing.
 */
export function DistributorGateDrawingView() {
    return (
        <div className="ffl-gate__drawing" aria-hidden="true">
            <svg viewBox="0 0 220 92">
                <path className="ffl-gate__ground" d="M2 80h216" />
                <path d="M2 46h8M0 54h12M4 62h6" />
                <rect className="ffl-gate__fill" x="16" y="30" width="62" height="40" rx="3" />
                <rect className="ffl-gate__paper" x="26" y="42" width="16" height="16" rx="1" />
                <path d="M34 42v6" />
                <rect className="ffl-gate__paper" x="48" y="42" width="16" height="16" rx="1" />
                <path d="M56 42v6" />
                <path className="ffl-gate__fill" d="M78 42h18l12 14v14H78z" />
                <path className="ffl-gate__paper" d="M83 47h11l7 8H83z" />
                <circle className="ffl-gate__paper" cx="34" cy="72" r="7" />
                <circle className="ffl-gate__paper" cx="92" cy="72" r="7" />
                <path d="M116 62h14" strokeDasharray="3 5" />
                <path d="m126 57 5 5-5 5" />
                <rect className="ffl-gate__fill" x="142" y="40" width="70" height="40" />
                <path className="ffl-gate__paper" d="M138 28h78l-4 12h-70z" />
                <path d="M155 28l-2 12M168 28v12M181 28v12M194 28l2 12" />
                <rect className="ffl-gate__paper" x="156" y="14" width="42" height="12" rx="2" />
                <rect className="ffl-gate__paper" x="148" y="48" width="16" height="13" />
                <rect className="ffl-gate__paper" x="190" y="48" width="16" height="13" />
                <rect className="ffl-gate__paper" x="169" y="56" width="16" height="24" />
            </svg>
        </div>
    );
}
