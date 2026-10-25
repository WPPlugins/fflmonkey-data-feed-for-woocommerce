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

import type { ExampleRow } from './example-rows';
import { dollars } from './price-shape';
import { t } from '../../i18n/index';

type RuleExamplesViewProps = {
    rows: ExampleRow[];
    isAnyRaised: boolean;
    isStale: boolean;
    isWaiting: boolean;
    error: string | null;
    hasPreview: boolean;
};

/**
 * The Examples table: real products with what the shop pays, sells at and makes, and a note when the floor raised one.
 *
 * @param props The rows and which state the examples are in.
 * @returns The table, or the note for the state.
 */
export function RuleExamplesView({ rows, isAnyRaised, isStale, isWaiting, error, hasPreview }: RuleExamplesViewProps) {
    if (error !== null) return <p className="pr-note is-warning">{error}</p>;
    if (isWaiting) return <p className="pr-muted">{t('Enter a price to see what it does to real products.')}</p>;
    if (!hasPreview) return <p className="pr-muted">{t('Working out prices…')}</p>;

    if (rows.length === 0) {
        return <p className="pr-muted">{t('No products to show yet: nothing in your catalogue matches.')}</p>;
    }

    return (
        <div className={'pr-examples-wrap' + (isStale ? ' is-stale' : '')} aria-busy={isStale}>
            <table className="pr-examples">
                <thead>
                    <tr>
                        <th>{t('Product')}</th>
                        <th>{t('You pay')}</th>
                        <th>{t('Sells at')}</th>
                        <th>{t('You make')}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ sample, isMine, why, pay, sell, make, isAtMap }) => (
                        <tr key={sample.product_id} className={isMine ? '' : 'is-other'}>
                            <td>
                                <div className="pr-ex-product">
                                    {sample.image_url ? (
                                        <img className="pr-ex-thumb" src={sample.image_url} alt="" loading="lazy" />
                                    ) : (
                                        <span className="pr-ex-thumb is-empty" aria-hidden="true" />
                                    )}
                                    <div>
                                        {sample.title}
                                        {why && <span className="pr-why">{why}</span>}
                                    </div>
                                </div>
                            </td>
                            <td>{pay !== null ? dollars(pay) : t('None')}</td>
                            <td className="pr-sells">
                                {sell !== null ? dollars(sell) : t('None')}
                                {isAtMap && ' *'}
                            </td>
                            <td className={make !== null && make < 0 ? 'pr-neg' : ''}>
                                {make === null ? t('None') : make < 0 ? `−${dollars(-make)}` : dollars(make)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {isAnyRaised && <p className="pr-foot">{t('* Raised to the MAP price: your store never sells below MAP.')}</p>}
        </div>
    );
}
