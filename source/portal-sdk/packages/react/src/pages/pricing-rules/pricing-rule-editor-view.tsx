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

import type { PricingRule } from './api';
import { RuleEditorSkeletonView } from './rule-editor-skeleton-view';
import { PricingRuleForm } from './rule-form';
import type { SubmitRule } from './use-rule-form';
import { t } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

/** The way back to the list: its href for a new tab, and the click that goes back. */
type BackLink = { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };

type PricingRuleEditorViewProps = {
    title: string;
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    hasLoaded: boolean;
    isNew: boolean;
    editing: PricingRule | null;
    rules: PricingRule[];
    isSaving: boolean;
    backLink: BackLink;
    onCancel: () => void;
    onSubmit: SubmitRule;
};

/**
 * The rule page: the way back, the title, and the form, or the notice for a rule that no longer exists.
 *
 * @param props The page's state and handlers.
 * @returns The page.
 */
export function PricingRuleEditorView({
    title,
    isLoading,
    isError,
    error,
    hasLoaded,
    isNew,
    editing,
    rules,
    isSaving,
    backLink,
    onCancel,
    onSubmit,
}: PricingRuleEditorViewProps) {
    return (
        <div className="content-wrapper pr-editor-page">
            <p className="pr-back">
                <a href={backLink.href} onClick={backLink.onClick}>
                    {t('← All pricing rules')}
                </a>
            </p>
            <div className="content-header">
                <h3>{title}</h3>
            </div>

            {isLoading && <RuleEditorSkeletonView />}

            {isError && (
                <div className="notice notice-error">
                    <p>{explainFailure(error, t('Failed to load your pricing rules.'))}</p>
                </div>
            )}

            {hasLoaded && !isNew && editing === null && (
                <div className="notice notice-warning">
                    <p>
                        {t('This pricing rule no longer exists. It may have been deleted.')}{' '}
                        <a href={backLink.href} onClick={backLink.onClick}>
                            {t('Back to your pricing rules')}
                        </a>
                    </p>
                </div>
            )}

            {hasLoaded && (isNew || editing !== null) && (
                <PricingRuleForm
                    key={editing?.id ?? 'new'}
                    initial={editing}
                    rules={rules}
                    nextSortOrder={rules.length}
                    onCancel={onCancel}
                    onSubmit={onSubmit}
                    submitting={isSaving}
                />
            )}
        </div>
    );
}
