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

namespace Fflmonkey\Feed\Admin\Setup;

/**
 * Which state a payment or licence page is in, and the colour its mascot's ring takes.
 */
final class LandedState {

    /** Each state's ring: `busy` turns, `ok` closes in tan, `warn` in gold, `fail` in red, `lost` dashes grey. */
    private const TONES = [
        'waiting'        => 'busy',
        'already_paid'   => 'ok',
        'bad_plan'       => 'warn',
        'not_renewable'  => 'warn',
        'stripe_error'   => 'fail',
        'link_expired'   => 'lost',
        'setup_expired'  => 'lost',
        'not_recognised' => 'fail',
        'other_store'    => 'warn',
        'not_active'     => 'warn',
        'other_product'  => 'lost',
        'unreachable'    => 'fail',
    ];

    /** The licence check's refusals, by the state each one draws. */
    private const REFUSALS = [
        'invalid_license'    => 'not_recognised',
        'domain_mismatch'    => 'other_store',
        'license_suspended'  => 'not_active',
        'product_unservable' => 'other_product',
    ];

    /** The payment tab's outcomes, by the state each one draws. */
    private const CHECKOUT_TAB = [
        'already_paid'  => 'already_paid',
        'expired'       => 'link_expired',
        'bad_plan'      => 'bad_plan',
        'not_renewable' => 'not_renewable',
    ];

    /**
     * The ring a state draws.
     *
     * @param string $state One of the states.
     *
     * @return string `busy`, `ok`, `warn`, `fail` or `lost`; `fail` for a state this class does not know.
     */
    public static function tone(string $state): string {

        return self::TONES[$state] ?? 'fail';
    }

    /**
     * The state a refusal from the licence check draws.
     *
     * @param string $reason The backend's refusal code.
     *
     * @return string The state; `not_recognised` for a code this class does not know.
     */
    public static function forRefusal(string $reason): string {

        return self::REFUSALS[$reason] ?? 'not_recognised';
    }

    /**
     * The state the payment tab draws for a press that did not open Stripe.
     *
     * @param string $outcome The outcome the setup API or the renewal answered.
     *
     * @return string The state; `stripe_error` for any other outcome.
     */
    public static function forCheckoutTab(string $outcome): string {

        return self::CHECKOUT_TAB[$outcome] ?? 'stripe_error';
    }
}
