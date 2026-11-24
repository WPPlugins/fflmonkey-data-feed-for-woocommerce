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

/**
 * Every stylesheet the screens need, as text, in one place.
 *
 * As text rather than as side-effect imports because the same screens render
 * in two places: the backend's hosted shell, where the sheet goes into the
 * document, and <ffl-portal> in a platform's own admin, where it goes into a
 * shadow root so wp-admin's CSS and ours cannot reach each other
 * (core/docs/history/plans/native-merchant-ui.md, Decision 3). A side-effect import
 * can only ever land in the document head.
 *
 * Order is cascade order. sonner first, because it injects the same sheet into
 * the head by itself and the theme's `[data-sonner-toast]` rules must win over
 * it; then the base, the WordPress theme, the shared pieces, and each screen.
 * The BigCommerce and Magento deltas are separate (`THEME_CSS`), loaded on top
 * of the WordPress theme on those platforms only. Each names its platform's
 * font; the host page loads it.
 *
 * ag-grid's two sheets (about 250 KB) are not here: only Inventory needs them,
 * so that screen attaches them where it renders (`useScopedStyles`).
 */
import sonner from 'sonner/dist/styles.css?inline';

import buttonTip from '../shared/button-tip.css?inline';
import confirmDialog from '../shared/confirm-dialog.css?inline';
import distributorGate from '../shared/distributor-gate.css?inline';
import readyList from '../shared/ready-list.css?inline';
import pagination from '../components/pagination/pagination.css?inline';
import rulePreview from '../components/rule-preview.css?inline';
import triggerSetEditor from '../components/trigger-set-editor.css?inline';
import categoryMappings from '../pages/category-mappings/category-mappings.css?inline';
import categorySetup from '../pages/category-setup/category-setup.css?inline';
import distributors from '../pages/distributors/distributors.css?inline';
import fflContributions from '../pages/ffl-contributions/ffl-contributions.css?inline';
import fflTransfers from '../pages/ffl-transfers/ffl-transfers.css?inline';
import dashboard from '../pages/home/dashboard.css?inline';
import inventory from '../pages/inventory/inventory.css?inline';
import onboarding from '../pages/onboarding/onboarding.css?inline';
import pricingRules from '../pages/pricing-rules/pricing-rules.css?inline';
import detail from '../pages/product-feed/detail.css?inline';
import productFeed from '../pages/product-feed/product-feed.css?inline';
import restrictions from '../pages/restrictions/restrictions.css?inline';
import departments from '../pages/restrictions/departments/departments.css?inline';
import ruleModal from '../pages/restrictions/rule-modal/rule-modal.css?inline';
import settings from '../pages/settings/settings.css?inline';
import account from '../pages/settings/account.css?inline';
import fastBoundBilling from '../pages/settings/fastbound-billing.css?inline';
import actionsMenu from '../shared/actions-menu.css?inline';
import support from '../pages/support/support.css?inline';
import supportReactions from '../pages/support/reactions.css?inline';
import emojiPicker from '../pages/support/emoji-picker.css?inline';
import syncWarning from '../layout/sync-warning.css?inline';
import tour from '../layout/tour.css?inline';
import base from './iframe.css?inline';
import themeBigcommerce from './theme-bigcommerce.css?inline';
import themeMagento from './theme-magento.css?inline';
import themeWordpress from './theme-wordpress.css?inline';

export const PORTAL_CSS: string = [
    sonner,
    base,
    themeWordpress,
    buttonTip,
    confirmDialog,
    readyList,
    distributorGate,
    pagination,
    rulePreview,
    triggerSetEditor,
    categoryMappings,
    categorySetup,
    distributors,
    fflTransfers,
    fflContributions,
    dashboard,
    inventory,
    onboarding,
    pricingRules,
    detail,
    productFeed,
    restrictions,
    departments,
    ruleModal,
    settings,
    account,
    fastBoundBilling,
    actionsMenu,
    support,
    supportReactions,
    emojiPicker,
    syncWarning,
    tour,
].join('\n');

/** The per-platform deltas, layered over the WordPress theme. WooCommerce has none. */
export const THEME_CSS: Readonly<Record<'bigcommerce' | 'magento', string>> = {
    bigcommerce: themeBigcommerce,
    magento: themeMagento,
};
