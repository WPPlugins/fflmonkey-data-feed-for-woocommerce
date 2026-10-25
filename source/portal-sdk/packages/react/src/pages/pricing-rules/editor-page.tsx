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

import { PricingRuleEditorView } from './pricing-rule-editor-view';
import { usePricingRuleEditor } from './use-pricing-rule-editor';

/**
 * /data-feed/pricing-rules/new and /data-feed/pricing-rules/{id}: one rule, on its own page.
 *
 * @returns The page.
 */
export function PricingRuleEditor() {
    const editor = usePricingRuleEditor();

    return (
        <PricingRuleEditorView
            title={editor.title}
            isLoading={editor.isLoading}
            isError={editor.isError}
            error={editor.error}
            hasLoaded={editor.hasLoaded}
            isNew={editor.isNew}
            editing={editor.editing}
            rules={editor.rules}
            isSaving={editor.isSaving}
            backLink={editor.backLink}
            onCancel={editor.backToList}
            onSubmit={editor.submit}
        />
    );
}
