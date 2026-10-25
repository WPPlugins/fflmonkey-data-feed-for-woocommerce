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

import { t, tNodes } from '../i18n/index';

import type { PreviewMode, RuleImpactPreview } from './rule-preview-types';
import { cappedCount, formatCount, hiddenByOnlyShow } from './rule-preview-words';

type RulePreviewHeadlineProps = {
    preview: RuleImpactPreview;
    mode: PreviewMode;
};

/**
 * How much of the catalogue the draft touches, in one sentence.
 *
 * @param props The preview and which headline to write for it.
 * @returns The headline paragraph.
 */
export function RulePreviewHeadline({ preview, mode }: RulePreviewHeadlineProps) {
    const total = cappedCount(preview.catalog_count, preview.scope_capped);

    if (!preview.narrowed) {
        return (
            <p className="rp-headline">
                {t("We can't narrow this one down: it could apply to any of your {total} products.", { total })}
            </p>
        );
    }

    const matched = cappedCount(preview.scope_count, preview.scope_capped);

    if (mode === 'only_show') {
        return (
            <p className="rp-headline">
                {tNodes('Keeps {matched} of your {total} products visible. {hidden} would stop being published.', {
                    matched: <strong>{matched}</strong>,
                    total,
                    hidden: <strong className="rp-danger">{formatCount(hiddenByOnlyShow(preview))}</strong>,
                })}
            </p>
        );
    }

    return (
        <p className="rp-headline">
            {mode === 'exclude'
                ? tNodes('Hides {matched} of your {total} products.', { matched: <strong>{matched}</strong>, total })
                : tNodes('Prices {matched} of your {total} products.', { matched: <strong>{matched}</strong>, total })}
        </p>
    );
}
