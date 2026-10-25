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

import { t, tn, tNodes } from '../i18n/index';

import { PreviewOutcomeCell } from './rule-preview-outcome';
import type { RuleImpactPreview } from './rule-preview-types';
import { formatCount } from './rule-preview-words';

type RulePreviewSamplesProps = {
    preview: RuleImpactPreview;
};

/**
 * The products the preview tried the draft on, before and after.
 *
 * @param props The preview whose samples to show.
 * @returns The caption and the sample table, or a note when there are none.
 */
export function RulePreviewSamples({ preview }: RulePreviewSamplesProps) {
    if (preview.samples.length === 0) {
        return (
            <p className="rp-muted">
                {t('No products to try this on: nothing in your catalogue matches it yet.')}
            </p>
        );
    }

    return (
        <>
            <p className="rp-sample-caption">
                {preview.changed === 0 ? (
                    t('Nothing changes for any of the {sampled} products we tried.', { sampled: formatCount(preview.sampled) })
                ) : (
                    <>
                        {tNodes('{changed} of the {sampled} products we tried change.', {
                            changed: <strong>{formatCount(preview.changed)}</strong>,
                            sampled: formatCount(preview.sampled),
                        })}{' '}
                        {tn('Here is {count}:', 'Here are {count}:', preview.samples.length)}
                    </>
                )}
            </p>

            <div className="rp-sample-scroll">
                <table className="table rp-sample-table">
                    <thead>
                        <tr>
                            <th>{t('Product')}</th>
                            <th style={{ width: 130 }}>{t('Now')}</th>
                            <th style={{ width: 130 }}>{t('After')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {preview.samples.map(sample => (
                            <tr key={sample.product_id} className={sample.changed ? 'rp-changed' : ''}>
                                <td>
                                    <div className="rp-sample-title">{sample.title}</div>
                                    {sample.upc && <div className="rp-sample-upc">{sample.upc}</div>}
                                </td>
                                <td>
                                    <PreviewOutcomeCell outcome={sample.before} />
                                </td>
                                <td>
                                    <PreviewOutcomeCell outcome={sample.after} isHighlighted={sample.changed} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
