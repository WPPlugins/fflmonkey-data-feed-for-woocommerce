<?php

/**
 * Data Feed by FFL Monkey.
 *
 * Fills a WooCommerce store with its distributors' catalogs at the shop's own
 * prices and keeps price, stock and availability current.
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
 * @package   Fflmonkey\Feed
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

declare(strict_types=1);

namespace Fflmonkey\Feed\Admin\Connection;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Support\ErrorReference;
use Fflmonkey\Feed\Catalog\BackendException;

/**
 * The Test connection button: one small catalog request, and what it says.
 */
final class ConnectionTest {

    /**
     * Asks the backend for one product and reports the feed's size, or why it could not.
     *
     * @return array{notice: string, kind: string, applied: bool} The notice, how to style it, and whether a request was made and answered.
     */
    public function run(): array {

        $plugin = Plugin::instance();

        if (!$plugin->settings()->canCallBackend()) {
            return ActionOutcome::declined(__('Not connected: there is no licence and token on this store yet.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        try {
            $page = $plugin->backendClient()->fetchCatalogPage(0, 1);
        } catch (BackendException $exception) {
            return self::problem($exception);
        }

        return ActionOutcome::applied(sprintf(
            /* translators: %s: number of products in this store's feed, already formatted. */
            __('Connected. Your feed has about %s products.', 'fflmonkey-data-feed-for-woocommerce'),
            number_format_i18n($page->total)
        ));
    }

    /**
     * What a failed request means to the merchant; the exception's own message, which carries the URL, the licence id and the raw body, goes to the log only.
     *
     * @param BackendException $exception Why the catalog request failed.
     *
     * @return array{notice: string, kind: string, applied: bool} Paused reads as connected, since the request reached FFL Monkey; a licence not entitled, a refused connection and an outage each have their own sentence, a failure with the reference it was logged under.
     */
    private static function problem(BackendException $exception): array {

        $reference = ErrorReference::shownFor($exception->status(), PluginLog::write('warning', 'Check connection: ' . $exception->getMessage(), $exception->reference()));

        if ($exception->isSyncPaused()) {
            return ActionOutcome::applied(__('Connected. Updates are paused for this store, so no product changes arrive until you resume them.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        if ($exception->licenseState() !== null) {
            return ActionOutcome::declined(__('Connected, but this store\'s plan is not active, so FFL Monkey is not sending products.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        if ($exception->isPermanent()) {
            return ActionOutcome::failed(ErrorReference::appendTo(__('FFL Monkey did not accept this store\'s connection. Reconnect the store to fix it.', 'fflmonkey-data-feed-for-woocommerce'), $reference));
        }

        return ActionOutcome::failed(ErrorReference::appendTo(__('FFL Monkey could not be reached just now. Nothing was changed. Try again in a few minutes.', 'fflmonkey-data-feed-for-woocommerce'), $reference));
    }
}
