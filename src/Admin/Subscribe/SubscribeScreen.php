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

use Fflmonkey\Feed\Plugin;
use Fflmonkey\Feed\Connect\LandingFacts;
use Fflmonkey\Feed\Admin\Setup\SetupFlash;
use Fflmonkey\Feed\Admin\Views\FallbackViews;

/**
 * The Data Feed page of a store whose licence was refused as not active: the plans when a subscription restores it, the wait while a payment lands, or nothing, which leaves the refusal's own screen. Disconnect stays under the plans and the wait.
 */
final class SubscribeScreen {

    /**
     * Asks FFL Monkey whether a subscription restores the licence, and draws what it answers.
     *
     * @return bool Whether a screen was drawn; false leaves the page to the refusal's screen.
     */
    public function render(): bool {

        $settings = Plugin::instance()->settings();
        $answer   = (new RenewalClient($settings))->show();

        switch (RenewalAnswer::show($answer['status'], $answer['body'])) {
            case RenewalAnswer::SHOW_PLANS:
                SubscribeAssets::print();
                SubscribeViews::screen(self::screen($answer['body']));
                FallbackViews::disconnectSection($settings->isConnected());

                return true;
            case RenewalAnswer::SHOW_WAIT:
                SubscribeAssets::print();
                SubscribeViews::waiting();
                FallbackViews::disconnectSection($settings->isConnected());

                return true;
            default:
                return false;
        }
    }

    /**
     * The payment tab's card, when the address names one.
     *
     * @return bool Whether it was drawn.
     */
    public function renderTab(): bool {

        $outcome = RenewalTab::requested();

        if ($outcome === '') {
            return false;
        }

        SubscribeAssets::print();
        SubscribeViews::checkoutTab($outcome, SetupFlash::take()['error'], RenewalTab::reference());

        return true;
    }

    /**
     * The plan step's facts from FFL Monkey's `checkout` answer.
     *
     * @param array<string, mixed> $body The answer.
     *
     * @return array<string, mixed> What SubscribeViews::screen() draws.
     */
    private static function screen(array $body): array {

        $connection = Plugin::instance()->connection();

        return [
            'product_label'  => 'Data Feed',
            'license_name'   => (string) ($body['license']['name'] ?? ''),
            'plans'          => (array) $body['plans'],
            'guarantee_days' => (int) ($body['guarantee_days'] ?? 0),
            'card_up_front'  => !empty($body['card_up_front']),
            'distributors'   => (new LandingFacts($connection))->get()['distributors'],
            'reason'         => SubscribeReason::of($body),
            'chosen_plan'    => RenewalAnswer::chosenPlan($body),
            'account_url'    => $connection->backendOrigin() . '/dashboard',
        ];
    }
}
