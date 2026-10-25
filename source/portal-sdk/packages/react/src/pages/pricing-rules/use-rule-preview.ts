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

import { useEffect, useRef, useState } from 'react';

import type { RuleImpactPreview } from '../../components/rule-preview';
import { usePreviewPricingRuleMutation, type PricingRuleInput } from './api';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** What `useRulePreview` returns. */
export type RulePreviewState = ReturnType<typeof useRulePreview>;

type KeyedPreview = { key: string; data: RuleImpactPreview };

/**
 * The examples, run by the server as the merchant types, once typing pauses. A late answer to an old draft is dropped.
 *
 * @param previewKey The draft as a JSON string; a change re-runs the preview.
 * @param initialId The rule being edited, or null for a new one.
 * @param previewDelayMs How long typing must pause before the preview runs.
 * @returns The latest preview, whether it is behind the draft, and the error if it failed.
 */
export function useRulePreview(previewKey: string, initialId: number | null, previewDelayMs: number) {
    const [runPreview] = usePreviewPricingRuleMutation();
    const [preview, setPreview] = useState<KeyedPreview | null>(null);
    const [error, setError] = useState<string | null>(null);
    const latest = useRef<string | null>(null);

    useEffect(() => {
        latest.current = previewKey;

        const timer = window.setTimeout(() => {
            runPreview({ id: initialId, body: JSON.parse(previewKey) as PricingRuleInput })
                .unwrap()
                .then(result => {
                    if (latest.current !== previewKey || !result?.preview) return;
                    setPreview({ key: previewKey, data: result.preview });
                    setError(null);
                })
                .catch((caught: unknown) => {
                    if (latest.current !== previewKey) return;
                    setError(explainFailure(caught, t('Could not work out the examples.')));
                });
        }, previewDelayMs);

        return () => window.clearTimeout(timer);
    }, [previewKey, previewDelayMs, initialId, runPreview]);

    return {
        preview: preview?.data ?? null,
        isStale: preview !== null && preview.key !== previewKey,
        error,
    };
}
