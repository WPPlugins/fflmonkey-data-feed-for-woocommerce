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

import { t } from '../../i18n/index';
import { importPercent, importSentence, type ImportFigure } from '../../lib/import-figure';

/** Where the merchant sees the products, in the platform's own admin. */
export type ProductsLink = { url: string; label: string };

/**
 * A link into the platform's own admin, which leaves the frame on a platform that frames the screens.
 *
 * @param props The link.
 * @returns The link.
 */
export function ProductsLinkView({ link }: { link: ProductsLink }) {
    return (
        <a className="hd-link" href={link.url} target="_top">
            {link.label}
        </a>
    );
}

/**
 * The thin line under an import's count.
 *
 * @param props The figure.
 * @returns The line.
 */
export function ImportBarView({ importing }: { importing: ImportFigure }) {
    return (
        <div className="hd-progress" aria-hidden="true">
            <span style={{ width: `${importPercent(importing)}%` }} />
        </div>
    );
}

/**
 * Home's one line while products are still arriving: how far they got, where they go, and why it is slow when it is.
 *
 * @param props The figure, the link to the products and the note about a slow import.
 * @returns The line.
 */
export function ImportLineView({ importing, productsLink, slowNote }: { importing: ImportFigure; productsLink: ProductsLink | null; slowNote: string | null }) {
    return (
        <div className="hd-import">
            <div className="hd-import__row">
                <span>
                    {!importing.isHeld && <b>{t('Importing your products.')}</b>} {importSentence(importing)}
                </span>
                {productsLink && <ProductsLinkView link={productsLink} />}
            </div>
            <ImportBarView importing={importing} />
            {slowNote && <p className="hd-import__slow">{slowNote}</p>}
        </div>
    );
}

/**
 * Home's line once the import has finished and nothing needs the merchant.
 *
 * @param props The figure and the link to the products.
 * @returns The line.
 */
export function AllClearView({ importing, productsLink }: { importing: ImportFigure; productsLink: ProductsLink | null }) {
    return (
        <div className="hd-allclear">
            <span className="hd-allclear__tick" aria-hidden="true">✓</span>
            <span>
                <b>{t('Nothing needs you.')}</b>{' '}
                {importing.inStore === null
                    ? t('Your distributors are connected and every change reached your store.')
                    : t('{count} products are on your website, and price and stock stay current by themselves.', { count: importing.inStore.toLocaleString('en-US') })}
            </span>
            {productsLink && <ProductsLinkView link={productsLink} />}
        </div>
    );
}
