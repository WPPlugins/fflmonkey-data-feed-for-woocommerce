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

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\SetupApi;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Connect\SetupSession;

/**
 * The plan's new tab: sent to Stripe Checkout, or shown why it could not be.
 */
final class Checkout {

    /** Stripe Checkout's own host: the only place a checkout redirect may go. */
    public const STRIPE_HOST = 'checkout.stripe.com';

    /**
     * Open Stripe Checkout for the plan posted.
     *
     * @param SetupRequest $request The licence and the plan posted.
     *
     * @return string Stripe's URL, or the checkout tab's screen naming the refusal.
     */
    public function open(SetupRequest $request): string {

        $licenseId = $request->licenseId();
        $plan      = $request->plan();
        $token     = SetupSession::forCurrentUser()->token();

        if ($token === '') {
            return self::tab('expired');
        }

        $response = (new SetupApi(Plugin::instance()->connection(), $token))->checkout($licenseId, $plan);

        if ($response['status'] === 410) {
            return self::tab('expired');
        }

        if (!$response['ok']) {
            return self::tab(self::refusal($response['body']), (string) $response['reference']);
        }

        $url = is_string($response['body']['url'] ?? null) ? $response['body']['url'] : '';

        if (!self::isStripeCheckout($url)) {
            return self::tab('stripe_error', PluginLog::write('error', 'Checkout answered an address that is not Stripe Checkout.'));
        }

        self::allowRedirectToStripe();

        return $url;
    }

    /**
     * The checkout tab's screen with an outcome.
     *
     * @param string $outcome `expired`, `already_paid`, `bad_plan` or `stripe_error`.
     * @param string $reference The reference a failure was logged under, or ''.
     *
     * @return string The screen's address.
     */
    private static function tab(string $outcome, string $reference = ''): string {

        $query = [SetupScreen::PARAM => 'checkout', 'outcome' => $outcome];

        if ($reference !== '') {
            $query['reference'] = $reference;
        }

        return ConnectView::page($query);
    }

    /**
     * The outcome a refusal shows.
     *
     * @param array<string,mixed> $body The refusal's body.
     *
     * @return string `already_paid` or `bad_plan` as the backend said, else `stripe_error`.
     */
    private static function refusal(array $body): string {

        $error = (string) ($body['error'] ?? '');

        return in_array($error, ['already_paid', 'bad_plan'], true) ? $error : 'stripe_error';
    }

    /**
     * Whether a URL is Stripe Checkout's, over https.
     *
     * @param string $url The URL the backend answered.
     *
     * @return bool True for `https://checkout.stripe.com/...` only.
     */
    public static function isStripeCheckout(string $url): bool {

        return wp_parse_url($url, PHP_URL_SCHEME) === 'https' && wp_parse_url($url, PHP_URL_HOST) === self::STRIPE_HOST;
    }

    /**
     * Widen `allowed_redirect_hosts` by Stripe's host, for this request alone.
     *
     * @return void
     */
    public static function allowRedirectToStripe(): void {

        add_filter('allowed_redirect_hosts', static function (array $hosts): array {

            return array_merge($hosts, [self::STRIPE_HOST]);
        });
    }
}
