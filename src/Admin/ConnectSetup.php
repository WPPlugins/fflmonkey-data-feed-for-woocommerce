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
use Fflmonkey\Feed\Admin\Setup\SetupScreen;
use Fflmonkey\Feed\Admin\Setup\SetupActions;

use const Fflmonkey\Feed\PLUGIN_FILE;

/**
 * Setting a store up, on the Data Feed page itself.
 *
 * A store with no licence opens this page on FFL Monkey's own connect
 * screens, exactly as they looked in the frame: the door with the product
 * wall, create an account or sign in, the licence, the plan and payment. The
 * markup and CSS are the backend's views, copied (`Admin\Setup\*Views`,
 * `assets/css/connect.css`), and every step is a call from this store's PHP to
 * FFL Monkey's setup API (`Connect\SetupApi`).
 *
 * ## Why here, and not on FFL Monkey's site
 *
 * The setup screens are the backend's (`resources/views/portal/connect/`).
 * They ran in an iframe on this page until WordPress.org's guidelines ruled
 * that out (guideline 8: no iframes that connect admin pages), and then for
 * one release behind a "Connect" button that sent the merchant's tab to our
 * site and back. A merchant should sign in where they already are, and the
 * screens are now this page's own. DECISIONS.md §42 has the reasoning, and
 * core/docs/reference/plugin-onboarding.md the API.
 *
 * ## Nothing about the store is sent before the merchant acts
 *
 * The door shows what the hosted one shows, so it asks FFL Monkey for the same
 * public facts (`Connect\LandingFacts`: free days, guarantee, distributors,
 * the wall's tiles; cached for an hour, nothing about this store in the
 * request), and the browser loads the logos and the wall's photographs from
 * FFL Monkey as the frame did. Submitting the sign-in or create-account form
 * is the first request that says anything about this store. From then on the
 * setup API is asked on each load, because the merchant has started setting
 * the store up with it.
 *
 * ## What never reaches the browser
 *
 * The connect token and the install nonce (kept server side, see
 * `Connect\SetupSession`), the activation code (claimed server to server the
 * moment the backend issues it), and the credentials the claim returns. A
 * password crosses this server once, from the form to FFL Monkey, and is not
 * kept. Card details never touch this site: paying is Stripe's own page.
 */
final class ConnectSetup {

    /** The admin-post action every setup form posts, and its nonce action. */
    public const ACTION = 'fflmonkey_feed_setup';

    /** The admin-ajax action the payment screen polls. */
    public const POLL = 'fflmonkey_feed_setup_poll';

    public const SOCIAL_POLL = 'fflmonkey_feed_setup_social_poll';

    public const SCRIPT_HANDLE = 'fflmonkey-feed-connect';

    public function register(): void {

        $actions = new SetupActions();

        add_action('admin_post_' . self::ACTION, [$actions, 'handle']);
        add_action('wp_ajax_' . self::POLL, [$actions, 'poll']);
        add_action('wp_ajax_' . self::SOCIAL_POLL, [$actions, 'socialPoll']);
    }

    /** The setup screens, for a store that holds no licence. */
    public function render(): void {

        (new SetupScreen())->render();
    }

    /**
     * The connect screens' stylesheet and script (the backend's, copied: see
     * `Setup\ConnectView`), on the Data Feed page of a store that is not
     * connected, which is the only place they draw.
     *
     * Absent rather than broken when a file is missing: every screen is a
     * plain form or link, and the script only adds what it adds on the hosted
     * screens (the register form's inline checks, the plan screen's wait).
     */
    public static function enqueue(): void {

        if (Plugin::instance()->settings()->isConnected()) {
            return;
        }

        $dir = plugin_dir_path(PLUGIN_FILE);
        $css = 'assets/css/connect.css';

        if (is_readable($dir . $css)) {
            // After the page's own stylesheet when it is there, so equal
            // rules resolve the copy's way; on its own when it is not.
            $deps = wp_style_is('fflmonkey-feed-admin', 'registered') ? ['fflmonkey-feed-admin'] : [];

            wp_enqueue_style('fflmonkey-feed-connect', plugins_url($css, PLUGIN_FILE), $deps, (string) filemtime($dir . $css));
        }

        $js = 'assets/js/connect.js';

        if (!is_readable($dir . $js)) {
            return;
        }

        wp_enqueue_script(self::SCRIPT_HANDLE, plugins_url($js, PLUGIN_FILE), [], (string) filemtime($dir . $js), true);
        wp_localize_script(self::SCRIPT_HANDLE, 'fflmonkeyFeedConnect', [
            'ajaxUrl'          => admin_url('admin-ajax.php'),
            'pollAction'       => self::POLL,
            'socialPollAction' => self::SOCIAL_POLL,
            'nonce'            => wp_create_nonce(self::ACTION),
            'messages'         => self::messages(),
        ]);
    }

    /**
     * What the create-account form tells the merchant in the browser, in the store's language.
     *
     * @return array<string, string> Each message by the key the script asks for.
     */
    private static function messages(): array {

        return [
            'firstNameRequired'    => __('The first name field is required.', 'fflmonkey-data-feed-for-woocommerce'),
            'firstNameTooLong'     => __('The first name field must not be greater than 120 characters.', 'fflmonkey-data-feed-for-woocommerce'),
            'lastNameRequired'     => __('The last name field is required.', 'fflmonkey-data-feed-for-woocommerce'),
            'lastNameTooLong'      => __('The last name field must not be greater than 120 characters.', 'fflmonkey-data-feed-for-woocommerce'),
            'businessNameRequired' => __('The business name field is required.', 'fflmonkey-data-feed-for-woocommerce'),
            'businessNameTooLong'  => __('The business name field must not be greater than 255 characters.', 'fflmonkey-data-feed-for-woocommerce'),
            'termsRequired'        => __('Tick the box to agree to the Terms of Sale and Services and the Privacy Policy.', 'fflmonkey-data-feed-for-woocommerce'),
            'emailRequired'        => __('The email field is required.', 'fflmonkey-data-feed-for-woocommerce'),
            'emailInvalid'         => __('The email field must be a valid email address.', 'fflmonkey-data-feed-for-woocommerce'),
            'emailTooLong'         => __('The email field must not be greater than 255 characters.', 'fflmonkey-data-feed-for-woocommerce'),
            'passwordRequired'     => __('The password field is required.', 'fflmonkey-data-feed-for-woocommerce'),
            /* translators: %d: the shortest password allowed, in characters. */
            'passwordTooShort' => __('The password field must be at least %d characters.', 'fflmonkey-data-feed-for-woocommerce'),
            'passwordMismatch' => __('The password field confirmation does not match.', 'fflmonkey-data-feed-for-woocommerce'),
            'showPassword'     => __('Show password', 'fflmonkey-data-feed-for-woocommerce'),
            'hidePassword'     => __('Hide password', 'fflmonkey-data-feed-for-woocommerce'),
            'unreachable'      => __('Could not reach the server. Check your connection and try again.', 'fflmonkey-data-feed-for-woocommerce'),
            'failed'           => __('Something went wrong creating the account. Please try again.', 'fflmonkey-data-feed-for-woocommerce'),
            /* translators: %s: the reference the store's log knows this error by, such as WP-7K3QX9PM. */
            'reference' => __('Reference: %s', 'fflmonkey-data-feed-for-woocommerce'),
        ];
    }
}
