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
use Fflmonkey\Feed\Admin\ConnectPage;
use Fflmonkey\Feed\Admin\OfflineFallback;

/**
 * The connection forms' two entry points: a plain POST that redirects, and the same action answered as JSON.
 */
final class ActionHandler {

    /**
     * Runs the posted action and redirects back to the page with its notice in the query string.
     *
     * @return void
     */
    public function handleAction(): void {

        $posted  = PostedAction::verified();
        $outcome = (new ActionDispatcher())->dispatch($posted->action(), $posted->confirmation());

        wp_safe_redirect(add_query_arg(
            ['page' => ConnectPage::SLUG, 'ffl_notice' => rawurlencode($outcome['notice'])],
            admin_url('admin.php')
        ));
        exit;
    }

    /**
     * Runs the posted action and answers JSON: the outcome, then either a reload or the re-rendered panel and facts.
     *
     * @return void
     */
    public function handleAjax(): void {

        $posted = PostedAction::verified();
        $action = $posted->action();

        if ($posted->isFromBridge() && !BridgeActions::mayRequest($action)) {
            wp_send_json_error([
                'message' => __(
                    'That action can only be run from the WordPress admin.',
                    'fflmonkey-data-feed-for-woocommerce'
                ),
                'kind' => 'error',
            ], 403);
        }

        $outcome = (new ActionDispatcher())->dispatch($action, $posted->confirmation());

        if ($this->reloadsThePage($action)) {
            wp_send_json_success($outcome + ['reload' => true]);
        }

        wp_send_json_success($outcome + [
            'reload' => false,
            'panel'  => $this->renderedPanel(),
            'facts'  => (new OfflineFallback())->facts(Plugin::instance()->settings()),
        ]);
    }

    /**
     * Whether the action turns this page into a different screen, so a reload is needed rather than a panel swap.
     *
     * @param string $action The action that ran.
     *
     * @return bool
     */
    private function reloadsThePage(string $action): bool {

        return in_array($action, ['disconnect', 'reconnect'], true);
    }

    /**
     * The fallback panel, freshly rendered so the numbers on screen match what just happened.
     *
     * @return string The panel's markup.
     */
    private function renderedPanel(): string {

        ob_start();
        (new OfflineFallback())->render(Plugin::instance()->settings());

        return (string) ob_get_clean();
    }
}
