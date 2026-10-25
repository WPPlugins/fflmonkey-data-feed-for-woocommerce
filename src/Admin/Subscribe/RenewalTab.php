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

namespace Fflmonkey\Feed\Admin\Subscribe;

/**
 * The payment tab's card, named in this page's own address by the redirect that could not open Stripe.
 */
final class RenewalTab {

    /** The outcome the card shows. */
    public const PARAM = 'ffl_renewal';

    /** The reference the failure was logged under. */
    public const REFERENCE = 'ffl_reference';

    private const OUTCOMES = ['already_paid', 'bad_plan', 'not_renewable', 'stripe_error'];

    /**
     * The outcome the address names.
     *
     * @return string One the card knows, or '' when the address names none.
     */
    public static function requested(): string {

        // Read only, from a redirect this plugin issued; it draws a card and changes nothing.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $outcome = isset($_GET[self::PARAM]) ? sanitize_key(wp_unslash($_GET[self::PARAM])) : '';

        return in_array($outcome, self::OUTCOMES, true) ? $outcome : '';
    }

    /**
     * The reference the address names.
     *
     * @return string The reference, or ''.
     */
    public static function reference(): string {

        // Read only, from a redirect this plugin issued; it draws a card and changes nothing.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $reference = isset($_GET[self::REFERENCE]) ? sanitize_text_field(wp_unslash($_GET[self::REFERENCE])) : '';

        return preg_match('/^[A-Z0-9-]{1,40}$/', $reference) === 1 ? $reference : '';
    }
}
