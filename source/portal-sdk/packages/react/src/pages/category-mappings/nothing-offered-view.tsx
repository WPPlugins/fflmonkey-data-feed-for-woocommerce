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

import type { MouseEvent } from 'react';

import type { SavedPlacementLine } from './nothing-offered-model';
import { t } from '../../i18n/index';

type ScreenLink = { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };

type NothingOfferedViewProps = {
    lines: readonly SavedPlacementLine[];
    distributorsLink: ScreenLink;
};

/**
 * The tab while the store's distributors offer nothing: why, the way to Distributors, and the saved placements to read.
 *
 * @param props The saved placements and the link to Distributors.
 * @returns The tab's body, with no Save.
 */
export function NothingOfferedView({ lines, distributorsLink }: NothingOfferedViewProps) {
    return (
        <div className="cs-body">
            <p className="cs-empty">{t('Nothing to choose yet: turn on a distributor first.')}</p>
            <p className="cs-empty">
                <a href={distributorsLink.href} className="button" onClick={distributorsLink.onClick}>
                    {t('Choose your distributors')}
                </a>
            </p>
            {lines.length > 0 && (
                <section className="cs-result">
                    <p className="cs-empty">{t('What you set up before is kept, and used once a distributor is on.')}</p>
                    <div className="cs-table" role="table" aria-label={t('Where your products go')}>
                        <div className="cs-tr cs-tr--head" role="row">
                            <span />
                            <span role="columnheader">{t('What we import')}</span>
                            <span />
                            <span role="columnheader">{t('In your store')}</span>
                        </div>
                        {lines.map(line => (
                            <div key={line.slug} className="cs-tr" role="row">
                                <span />
                                <span className="cs-what" role="cell">
                                    {line.ours}
                                </span>
                                <span className="cs-to" aria-hidden="true">
                                    →
                                </span>
                                <span role="cell">{line.store}</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
