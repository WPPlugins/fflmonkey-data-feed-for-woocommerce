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
 * What the page does with FFL Monkey's answer about subscribing again, and why it says the store is here. Pure, no WordPress.
 */
final class RenewalAnswer {

    /** Draw the plans. */
    public const SHOW_PLANS = 'plans';

    /** Draw the waiting card, which asks until the licence is active and then reloads. */
    public const SHOW_WAIT = 'wait';

    /** Draw the screen a refused licence always had. */
    public const SHOW_BOUNDARY = 'boundary';

    public const REASON_PAYMENT_FAILED    = 'payment_failed';
    public const REASON_TRIAL_ENDED       = 'trial_ended';
    public const REASON_CANCELED          = 'canceled';
    public const REASON_FREE_PERIOD_ENDED = 'free_period_ended';

    /** A checkout started after the stop and not finished. */
    public const REASON_UNFINISHED = 'unfinished';

    /** A reason this copy does not know. */
    public const REASON_OTHER = 'other';

    private const KNOWN_REASONS = [
        self::REASON_PAYMENT_FAILED,
        self::REASON_TRIAL_ENDED,
        self::REASON_CANCELED,
        self::REASON_FREE_PERIOD_ENDED,
    ];

    /**
     * What to draw for the page's first answer.
     *
     * @param int $status The answer's HTTP status, 0 when nothing answered.
     * @param array<string, mixed> $body The decoded answer.
     *
     * @return string One of the SHOW_ constants: the plans for `checkout`, the wait for `activating` and `entitled`, else the boundary.
     */
    public static function show(int $status, array $body): string {

        if ($status !== 200) {
            return self::SHOW_BOUNDARY;
        }

        switch ((string) ($body['outcome'] ?? '')) {
            case 'checkout':
                return is_array($body['plans'] ?? null) ? self::SHOW_PLANS : self::SHOW_BOUNDARY;
            case 'activating':
            case 'entitled':
                return self::SHOW_WAIT;
            default:
                return self::SHOW_BOUNDARY;
        }
    }

    /**
     * What the waiting card does with an answer, once a checkout was started on the page.
     *
     * @param int $status The answer's HTTP status, 0 when nothing answered.
     * @param array<string, mixed> $body The decoded answer.
     *
     * @return array{entitled: bool, expired: bool, cancelled: bool} Reload into the screens once entitled, reload into setup when the licence turns out never connected, else keep waiting.
     */
    public static function poll(int $status, array $body): array {

        return [
            'entitled'  => $status === 200 && ($body['outcome'] ?? '') === 'entitled',
            'expired'   => $status === 409 && ($body['error'] ?? '') === 'license_pending',
            'cancelled' => false,
        ];
    }

    /**
     * What a press on the plans led to.
     *
     * @param int $status The checkout answer's HTTP status, 0 when nothing answered.
     * @param array<string, mixed> $body The decoded answer.
     *
     * @return string `open` for a URL to open, else the payment tab's outcome: `already_paid`, `bad_plan`, `not_renewable` or `stripe_error`.
     */
    public static function checkout(int $status, array $body): string {

        $error = (string) ($body['error'] ?? '');

        if ($status === 200 && is_string($body['url'] ?? null) && $body['url'] !== '') {
            return 'open';
        }

        if ($status === 409 && $error === 'already_paid') {
            return 'already_paid';
        }

        if ($status === 409) {
            return 'not_renewable';
        }

        return $status === 422 && $error === 'bad_plan' ? 'bad_plan' : 'stripe_error';
    }

    /**
     * Why the store is asked to subscribe.
     *
     * @param array<string, mixed> $body The `checkout` answer.
     *
     * @return string One of the REASON_ constants: an unfinished checkout first, then the reason FFL Monkey gave when this copy knows it.
     */
    public static function reason(array $body): string {

        if (is_string($body['checkout_started_on'] ?? null) && $body['checkout_started_on'] !== '') {
            return self::REASON_UNFINISHED;
        }

        $reason = (string) ($body['reason'] ?? '');

        return in_array($reason, self::KNOWN_REASONS, true) ? $reason : self::REASON_OTHER;
    }

    /**
     * The plan to tick: the unfinished checkout's, when it is on sale.
     *
     * @param array<string, mixed> $body The `checkout` answer.
     *
     * @return string The plan's slug, or '' for the plans' own order.
     */
    public static function chosenPlan(array $body): string {

        $chosen = (string) ($body['chosen_plan'] ?? '');

        foreach ((array) ($body['plans'] ?? []) as $plan) {
            if (is_array($plan) && ($plan['slug'] ?? '') === $chosen && $chosen !== '') {
                return $chosen;
            }
        }

        return '';
    }
}
