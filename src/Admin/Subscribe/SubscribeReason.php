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

use DateTimeZone;

/**
 * Why the store is asked to subscribe, in a line above the plans: what stopped Data Feed, and on which day.
 */
final class SubscribeReason {

    /**
     * The line's tone and words for FFL Monkey's `checkout` answer.
     *
     * @param array<string, mixed> $body The answer: `reason`, `stopped_on`, `cancels_on` and `checkout_started_on`.
     *
     * @return array{tone: string, text: string} `warning` or `info`, and the sentence.
     */
    public static function of(array $body): array {

        $reason  = RenewalAnswer::reason($body);
        $stopped = self::day($body['stopped_on'] ?? null);

        if ($reason === RenewalAnswer::REASON_UNFINISHED) {
            return self::info(sprintf(
                /* translators: %s: the day the checkout was started. */
                __("You started subscribing again on %s, but the payment wasn't finished, and nothing was charged. Data Feed stays paused until a plan is paid.", 'fflmonkey-data-feed-for-woocommerce'),
                self::day($body['checkout_started_on'])
            ));
        }

        if ($stopped === '') {
            return self::other();
        }

        switch ($reason) {
            case RenewalAnswer::REASON_PAYMENT_FAILED:
                return self::warning(self::paymentFailed($stopped, self::day($body['cancels_on'] ?? null)));
            case RenewalAnswer::REASON_CANCELED:
                /* translators: %s: the day the subscription ended. */
                return self::warning(sprintf(__('Your subscription ended on %s, and your distributor products were moved to drafts. Subscribe and they are published again.', 'fflmonkey-data-feed-for-woocommerce'), $stopped));
            case RenewalAnswer::REASON_TRIAL_ENDED:
                /* translators: %s: the day the free trial ended. */
                return self::warning(sprintf(__('Your free trial ended on %s, so Data Feed paused: prices and stock stopped updating, and your products are still in your store.', 'fflmonkey-data-feed-for-woocommerce'), $stopped));
            case RenewalAnswer::REASON_FREE_PERIOD_ENDED:
                /* translators: %s: the day the free period ended. */
                return self::warning(sprintf(__('Your free period ended on %s, so Data Feed paused: prices and stock stopped updating, and your products are still in your store.', 'fflmonkey-data-feed-for-woocommerce'), $stopped));
            default:
                return self::other();
        }
    }

    /**
     * A failed payment, with the day it is cancelled when FFL Monkey gave one.
     *
     * @param string $stopped The day Data Feed paused, in words.
     * @param string $cancels The day it is cancelled if still unpaid, in words, or ''.
     *
     * @return string The sentences.
     */
    private static function paymentFailed(string $stopped, string $cancels): string {

        /* translators: %s: the day Data Feed paused. */
        $line = sprintf(__("Your card payment didn't go through, so Data Feed paused on %s: prices and stock stopped updating, and your products are still in your store.", 'fflmonkey-data-feed-for-woocommerce'), $stopped);

        if ($cancels === '') {
            return $line;
        }

        /* translators: %s: the day the subscription is cancelled if it is still unpaid. */
        return $line . ' ' . sprintf(__('If it is still unpaid on %s, the subscription is cancelled.', 'fflmonkey-data-feed-for-woocommerce'), $cancels);
    }

    /**
     * The line for a reason this copy does not know, or one with no day.
     *
     * @return array{tone: string, text: string} The line.
     */
    private static function other(): array {

        return self::info(__('Data Feed is paused until a plan is paid.', 'fflmonkey-data-feed-for-woocommerce'));
    }

    /**
     * A warning line.
     *
     * @param string $text The sentence.
     *
     * @return array{tone: string, text: string} The line.
     */
    private static function warning(string $text): array {

        return ['tone' => 'warning', 'text' => $text];
    }

    /**
     * An information line.
     *
     * @param string $text The sentence.
     *
     * @return array{tone: string, text: string} The line.
     */
    private static function info(string $text): array {

        return ['tone' => 'info', 'text' => $text];
    }

    /**
     * A day FFL Monkey sent, in the store's date format, read as the UTC day it names.
     *
     * @param mixed $day `YYYY-MM-DD`, or anything else.
     *
     * @return string The day in words, or '' when it is not a day.
     */
    private static function day($day): string {

        if (!is_string($day) || preg_match('/^\d{4}-\d{2}-\d{2}$/', $day) !== 1) {
            return '';
        }

        $timestamp = strtotime($day . ' 12:00:00 UTC');

        return $timestamp === false ? '' : (string) wp_date((string) get_option('date_format'), $timestamp, new DateTimeZone('UTC'));
    }
}
