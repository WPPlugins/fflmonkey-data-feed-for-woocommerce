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

use Fflmonkey\Feed\Admin\ConnectPage;

/**
 * What a connection form posted, read once the caller's capability and nonce are verified.
 */
final class PostedAction {

    /**
     * @readonly
     *
     * @var string
     */
    private $action;

    /**
     * @readonly
     *
     * @var bool
     */
    private $isFromBridge;

    /**
     * @readonly
     *
     * @var string
     */
    private $confirmation;

    /**
     * Takes the fields, already read and sanitized.
     *
     * @param string $action The `do` field, as a key.
     * @param bool $isFromBridge Whether the caller declared itself the screens' bridge.
     * @param string $confirmation What was typed in the teardown's confirmation box.
     */
    private function __construct(string $action, bool $isFromBridge, string $confirmation) {

        $this->action       = $action;
        $this->isFromBridge = $isFromBridge;
        $this->confirmation = $confirmation;
    }

    /**
     * Refuses a caller without the capability, then one without the nonce, then reads the form.
     *
     * @return self The posted action. Dies when refused.
     */
    public static function verified(): self {

        if (!current_user_can('manage_woocommerce')) {
            wp_die(esc_html__('Insufficient permissions.', 'fflmonkey-data-feed-for-woocommerce'));
        }

        check_admin_referer(ConnectPage::ACTION_KEY);

        return new self(
            isset($_POST['do']) ? sanitize_key(wp_unslash($_POST['do'])) : '',
            isset($_POST['via']) && sanitize_key(wp_unslash($_POST['via'])) === 'bridge',
            isset($_POST['confirm']) ? sanitize_text_field(wp_unslash($_POST['confirm'])) : ''
        );
    }

    /**
     * The action the form asked for.
     *
     * @return string The `do` field, as a key.
     */
    public function action(): string {

        return $this->action;
    }

    /**
     * Whether the caller declared itself the screens' bridge rather than one of wp-admin's own forms.
     *
     * @return bool
     */
    public function isFromBridge(): bool {

        return $this->isFromBridge;
    }

    /**
     * What the merchant typed to confirm a teardown.
     *
     * @return string The text, '' when nothing was typed.
     */
    public function confirmation(): string {

        return $this->confirmation;
    }
}
