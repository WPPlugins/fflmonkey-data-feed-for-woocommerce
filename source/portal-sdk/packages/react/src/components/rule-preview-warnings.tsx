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

import { t } from '../i18n/index';

import type { PreviewMode, RuleImpactPreview } from './rule-preview-types';
import { formatCount } from './rule-preview-words';

type RulePreviewWarningsProps = {
    preview: RuleImpactPreview;
    mode: PreviewMode;
};

/**
 * The notes under the headline: a draft that matches nothing, a capped count, an inexact count, a timeout.
 *
 * @param props The preview and which mode it was asked in.
 * @returns The notes that apply, or nothing.
 */
export function RulePreviewWarnings({ preview, mode }: RulePreviewWarningsProps) {
    return (
        <>
            {preview.zero_match && (
                <p className="rp-note is-danger">
                    <strong>{t('This matches nothing.')}</strong>{' '}
                    {mode === 'only_show'
                        ? t('An only-show rule that matches nothing contributes nothing to what stays visible.')
                        : t('It will save, it will be evaluated on every product, and it will never fire. Check its filters.')}
                </p>
            )}

            {preview.scope_capped && (
                <p className="rp-note is-warning">
                    {t('This is too broad to count exactly: we stopped at {limit}. The examples below are still real.', {
                        limit: formatCount(preview.limits.max_count - 1),
                    })}
                </p>
            )}

            {!preview.scope_exact && !preview.zero_match && (
                <p className="rp-note">
                    {t(
                        'That count is an upper bound. This rule also filters on things checked per distributor offer (a wholesale cost band, a MAP requirement or a stock floor), so it will fire on some of those products and not others. The examples below run the real check.',
                    )}
                </p>
            )}

            {preview.timed_out && (
                <p className="rp-note is-warning">
                    {t('We ran out of time after {seconds} seconds and sampled {sampled} products rather than the full pool.', {
                        seconds: preview.limits.timeout_seconds,
                        sampled: formatCount(preview.sampled),
                    })}
                </p>
            )}
        </>
    );
}
