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

import { StorePricingView } from './store-pricing-view';
import { useStorePricing } from './use-store-pricing';

/**
 * Store-wide pricing: what applies to every product, in the order a price is built (margin, then rounding, then the MAP
 * floor), as one line whose Change opens the fields in a modal.
 *
 * @returns The card.
 */
export function StorePricingSection() {
    const storePricing = useStorePricing();

    return (
        <StorePricingView
            draft={storePricing.draft}
            marginInput={storePricing.marginInput}
            stored={storePricing.stored}
            facts={storePricing.facts}
            hasUnsavedChanges={storePricing.hasUnsavedChanges}
            isOpen={storePricing.isOpen}
            isSaving={storePricing.isSaving}
            changeButton={storePricing.changeButton}
            dialogBody={storePricing.dialogBody}
            example={storePricing.example}
            everyProductRule={storePricing.everyProductRule}
            onOpen={storePricing.open}
            onClose={storePricing.close}
            onPatch={storePricing.patchDraft}
            onSave={storePricing.save}
        />
    );
}
