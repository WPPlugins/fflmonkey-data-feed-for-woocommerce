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

import { RulePreviewHeadline } from './rule-preview-headline';
import { RulePreviewSamples } from './rule-preview-samples';
import type { PreviewMode, RuleImpactPreview } from './rule-preview-types';
import { RulePreviewWarnings } from './rule-preview-warnings';

export type { PreviewMode, PreviewOutcome, PreviewSample, RuleImpactPreview } from './rule-preview-types';

type RulePreviewPanelProps = {
    preview: RuleImpactPreview | null;
    mode: PreviewMode;
    isLoading: boolean;
    error: string | null;
};

/**
 * The preview panel: how much the draft touches, what to watch out for, and what it does to real products.
 *
 * @param props The preview, its mode, and whether it is still loading or failed.
 * @returns The panel, or nothing before the first preview.
 */
export function RulePreviewPanel({ preview, mode, isLoading, error }: RulePreviewPanelProps) {
    if (isLoading) {
        return (
            <div className="rp-panel">
                <p className="rp-muted">{t('Working out what this would do…')}</p>
            </div>
        );
    }

    if (error !== null) {
        return (
            <div className="rp-panel is-error">
                <p>{error}</p>
            </div>
        );
    }

    if (preview === null) {
        return null;
    }

    return (
        <div className="rp-panel">
            <RulePreviewHeadline preview={preview} mode={mode} />
            <RulePreviewWarnings preview={preview} mode={mode} />
            <RulePreviewSamples preview={preview} />
        </div>
    );
}
