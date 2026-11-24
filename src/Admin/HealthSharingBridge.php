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

namespace Fflmonkey\Feed\Admin;

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\HealthSharing\HealthSharingChange;

/**
 * Lets the merchant's Settings turn the website health report on or off over admin-ajax, and gives the page its state.
 */
final class HealthSharingBridge {

    public const AJAX_ACTION = 'fflmonkey_feed_health_sharing';

    /** The posted field: `yes` or `no`. */
    public const FIELD = 'share';

    /**
     * Hooks the admin-ajax action.
     *
     * @return void
     */
    public function register(): void {

        add_action('wp_ajax_' . self::AJAX_ACTION, [$this, 'handleAjax']);
    }

    /**
     * Whether the website shares its health, and whether wp-config.php sets it, as the screens read it.
     *
     * @param Settings $settings The plugin's configuration.
     *
     * @return array{is_on: bool, is_pinned: bool} The state.
     */
    public static function state(Settings $settings): array {

        return [
            'is_on'     => $settings->sharesHealth(),
            'is_pinned' => $settings->healthSharingIsPinned(),
        ];
    }

    /**
     * Saves `yes` or `no` for a signed-in shop manager, and answers the state after it.
     *
     * @return void
     */
    public function handleAjax(): void {

        $hasValidNonce = check_ajax_referer(self::AJAX_ACTION, false, false) !== false;
        $settings      = Plugin::instance()->settings();
        $change        = HealthSharingChange::decide(
            $hasValidNonce,
            current_user_can('manage_woocommerce'),
            $settings->healthSharingIsPinned(),
            isset($_POST[self::FIELD]) ? sanitize_key(wp_unslash($_POST[self::FIELD])) : ''
        );

        if ($change->isRefused()) {
            wp_send_json_error(['code' => $change->refusal(), 'message' => self::refusalMessage($change->refusal())], $change->status());

            return;
        }

        update_option(Settings::OPTION_SHARE_HEALTH, $change->stored());
        wp_send_json_success(self::state($settings));
    }

    /**
     * A refusal in the merchant's words.
     *
     * @param string $refusal One of HealthSharingChange's REFUSED_ codes.
     *
     * @return string The sentence.
     */
    private static function refusalMessage(string $refusal): string {

        switch ($refusal) {
            case HealthSharingChange::REFUSED_NONCE:
                return __('This page has expired. Reload it and try again.', 'fflmonkey-data-feed-for-woocommerce');
            case HealthSharingChange::REFUSED_CAPABILITY:
                return __('You are not allowed to manage this website.', 'fflmonkey-data-feed-for-woocommerce');
            case HealthSharingChange::REFUSED_PINNED:
                return __('This website\'s wp-config.php sets whether its health is shared, so it cannot be changed here.', 'fflmonkey-data-feed-for-woocommerce');
            default:
                return __('Website health sharing can only be turned on or off.', 'fflmonkey-data-feed-for-woocommerce');
        }
    }
}
