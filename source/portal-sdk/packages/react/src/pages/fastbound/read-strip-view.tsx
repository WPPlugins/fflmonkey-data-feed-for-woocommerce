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

import type { ScreenLink } from './use-screen-link';
import { t } from '../../i18n/index';

type ReadStripViewProps = {
    /** "Nothing needs you." or "Connected.". */
    verdict: string;
    /** When FastBound was last read, and what it counted. */
    line: string;
    /** The link to In-house inventory, shown where the host can open it. */
    inventoryLink: ScreenLink;
    /** What the last read left out that the merchant can fix. */
    notes: string[];
};

/**
 * Home's green strip for the connection: the verdict, the last read, the way to the rows it keeps, and the notes under it.
 *
 * @param props The verdict, the line, the link to In-house inventory and the notes.
 * @returns The strip.
 */
export function ReadStripView({ verdict, line, inventoryLink, notes }: ReadStripViewProps) {
    return (
        <>
            <div className="hd-allclear">
                <span className="hd-allclear__tick" aria-hidden="true">✓</span>
                <span>
                    <b>{verdict}</b> {line}
                </span>
                {inventoryLink.isShown && (
                    <a className="hd-link" href={inventoryLink.href} onClick={inventoryLink.onClick}>
                        {t('See them in In-house inventory')}
                    </a>
                )}
            </div>
            {notes.length > 0 && (
                <p className="hd-notes">
                    {notes.map(note => (
                        <span key={note} className="hd-note">
                            {note}
                        </span>
                    ))}
                </p>
            )}
        </>
    );
}
