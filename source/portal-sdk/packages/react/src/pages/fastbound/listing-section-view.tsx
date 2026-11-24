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

import type { ReactNode } from 'react';

import { t } from '../../i18n/index';

/**
 * What is listed: its heading and what the switches decide, then the switches or what stands in for them.
 *
 * @param props The heading's id, and what goes under it.
 * @returns The section.
 */
export function ListingSectionView({ titleId, children }: { titleId: string; children: ReactNode }) {
    return (
        <section className="ex-section" aria-labelledby={titleId}>
            <div className="ex-section__head">
                <div>
                    <h4 id={titleId}>{t('What is listed')}</h4>
                    <p>{t('Only firearms acquired these ways and kept in these locations go on your website. Leave repairs, pawns and anything else not for sale turned off.')}</p>
                </div>
            </div>
            {children}
        </section>
    );
}
