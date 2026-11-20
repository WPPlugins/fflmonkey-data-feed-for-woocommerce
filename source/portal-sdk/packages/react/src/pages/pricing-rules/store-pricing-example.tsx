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

import { Fragment } from 'react';

import type { PricePreview } from './store-pricing-preview';
import { t } from '../../i18n/index';

type StorePricingExampleProps = {
    preview: PricePreview;
};

/**
 * The preview card: one price through the three settings, step by step, so a change reads as money.
 *
 * @param props How the example's price is made.
 * @returns The card.
 */
export function StorePricingExample({ preview }: StorePricingExampleProps) {
    return (
        <div className="pr-store-preview">
            <p className="pr-store-preview-title">{t('Preview')}</p>
            <dl>
                {preview.lines.map(line => (
                    <Fragment key={line.kind}>
                        <dt>{line.label}</dt>
                        <dd>{line.amount}</dd>
                    </Fragment>
                ))}
                <dt className="is-total">{t('It sells at')}</dt>
                <dd className="is-total" aria-live="polite" aria-atomic="true"><strong>{preview.sells}</strong></dd>
            </dl>
            <p className="pr-store-preview-note">{preview.note}</p>
        </div>
    );
}
