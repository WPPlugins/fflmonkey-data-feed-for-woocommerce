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

use DateTimeZone;

/**
 * The plan screen's sentences: what a plan costs a month, what is billed and when, and the button's label.
 */
final class PlanWording {

    /**
     * What every plan includes, each with a line under it.
     *
     * @return list<array{title:string, detail:string}> The lines, in the store's language.
     */
    public static function included(): array {

        return [
            [
                'title'  => __('Every supported distributor you connect', 'fflmonkey-data-feed-for-woocommerce'),
                'detail' => __('Automatically import products, prices and stock.', 'fflmonkey-data-feed-for-woocommerce'),
            ],
            [
                'title'  => __('Prices and stock pushed as they change', 'fflmonkey-data-feed-for-woocommerce'),
                'detail' => __('Your store always up to date, no manual work.', 'fflmonkey-data-feed-for-woocommerce'),
            ],
            [
                'title'  => __('Your own pricing rules and restrictions', 'fflmonkey-data-feed-for-woocommerce'),
                'detail' => __("Set margins and MAP rules, hide what you don't sell.", 'fflmonkey-data-feed-for-woocommerce'),
            ],
            [
                'title'  => __('Unlimited products', 'fflmonkey-data-feed-for-woocommerce'),
                'detail' => __('No limits as your business grows.', 'fflmonkey-data-feed-for-woocommerce'),
            ],
        ];
    }

    /**
     * The product's name with the brand.
     *
     * @param string $productLabel The product's own name, such as "Data Feed".
     *
     * @return string "FFL Monkey Data Feed".
     */
    public static function productTitle(string $productLabel): string {

        /* translators: %s: the product's name, such as Data Feed. */
        return sprintf(__('FFL Monkey %s', 'fflmonkey-data-feed-for-woocommerce'), $productLabel);
    }

    /**
     * What a plan costs a month: a yearly price divided by twelve, rounded to the cent.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     *
     * @return int Cents a month.
     */
    public static function perMonthCents(array $plan): int {

        $amountCents = (int) $plan['amount_cents'];

        return $plan['interval'] === 'year' ? intdiv(2 * $amountCents + 12, 24) : $amountCents;
    }

    /**
     * What follows a plan's monthly figure.
     *
     * @param bool $isYear Whether the plan is billed yearly.
     *
     * @return string "/ month equivalent" or "/ month".
     */
    public static function perMonthUnit(bool $isYear): string {

        return $isYear ? __('/ month equivalent', 'fflmonkey-data-feed-for-woocommerce') : __('/ month', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * How many months of a year a plan saves against paying monthly.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     * @param array<string,mixed>|null $monthly The monthly plan, if there is one.
     *
     * @return int Whole months, 0 when it saves less than half a month.
     */
    public static function monthsFree(array $plan, ?array $monthly): int {

        if ($monthly === null || (int) $plan['annual_saving_cents'] <= 0 || (int) $monthly['amount_cents'] <= 0) {
            return 0;
        }

        return (int) round((int) $plan['annual_saving_cents'] / (int) $monthly['amount_cents']);
    }

    /**
     * What share of a year paid monthly a plan saves, in whole percent rounded half up.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     * @param array<string,mixed>|null $monthly The monthly plan, if there is one.
     *
     * @return int The percentage, 0 when there is nothing to compare with.
     */
    public static function savingPercent(array $plan, ?array $monthly): int {

        $monthlyYearCents = $monthly === null ? 0 : (int) $monthly['annualised_cents'];
        $savingCents      = (int) $plan['annual_saving_cents'];

        if ($monthlyYearCents <= 0 || $savingCents <= 0) {
            return 0;
        }

        return intdiv(200 * $savingCents + $monthlyYearCents, 2 * $monthlyYearCents);
    }

    /**
     * A plan's name.
     *
     * @param bool $isYear Whether the plan is billed yearly.
     *
     * @return string "Yearly" or "Monthly".
     */
    public static function name(bool $isYear): string {

        return $isYear ? __('Yearly', 'fflmonkey-data-feed-for-woocommerce') : __('Monthly', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * The line under a plan's name in the choice: what is billed, and when.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     * @param bool $hasTrial Whether the plan starts with a free trial.
     *
     * @return string How it is billed.
     */
    public static function optionNote(array $plan, bool $hasTrial): string {

        $price = ConnectView::money((int) $plan['amount_cents']);

        if ($plan['interval'] !== 'year') {
            /* translators: %s: the monthly price. */
            return sprintf($hasTrial ? __('%s billed monthly after the trial', 'fflmonkey-data-feed-for-woocommerce') : __('%s billed monthly', 'fflmonkey-data-feed-for-woocommerce'), $price);
        }

        /* translators: %s: the yearly price. */
        return sprintf($hasTrial ? __('%s billed once a year after the trial', 'fflmonkey-data-feed-for-woocommerce') : __('%s billed once a year', 'fflmonkey-data-feed-for-woocommerce'), $price);
    }

    /**
     * Why the free days are not there, when a rule refuses a plan that carries them.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     *
     * @return string The sentence, or empty.
     */
    public static function trialRefused(array $plan): string {

        $offered = (int) ($plan['offered_days'] ?? 0);

        if ($offered <= 0 || (int) ($plan['trial_days'] ?? 0) > 0) {
            return '';
        }

        /* translators: %d: the number of days the free trial lasts. */
        return sprintf(_n('The %d free day is once per account, for a store new to FFL Monkey.', 'The %d free days are once per account, for a store new to FFL Monkey.', $offered, 'fflmonkey-data-feed-for-woocommerce'), $offered);
    }

    /**
     * The months a yearly plan saves, said after its billing line.
     *
     * @param array<string,mixed> $plan A plan from PlanMenu.
     * @param array<string,mixed>|null $monthly The monthly plan, if there is one.
     *
     * @return string "(2 months free)", or empty when it saves less than a month.
     */
    public static function monthsFreeNote(array $plan, ?array $monthly): string {

        $monthsFree = $plan['interval'] === 'year' ? self::monthsFree($plan, $monthly) : 0;

        if ($monthsFree < 1) {
            return '';
        }

        /* translators: %d: how many months of the year are free. */
        return sprintf(_n('(%d month free)', '(%d months free)', $monthsFree, 'fflmonkey-data-feed-for-woocommerce'), $monthsFree);
    }

    /**
     * The badge beside the recommended plan: the share it saves, or the saving.
     *
     * @param array<string,mixed> $plan The recommended plan.
     * @param array<string,mixed>|null $monthly The monthly plan, if there is one.
     *
     * @return string The badge.
     */
    public static function badge(array $plan, ?array $monthly): string {

        $percent = self::savingPercent($plan, $monthly);

        if ($percent >= 1) {
            /* translators: %d: the percentage the plan saves. */
            return sprintf(__('Save %d%%', 'fflmonkey-data-feed-for-woocommerce'), $percent);
        }

        /* translators: %s: how much the plan saves in a year. */
        return sprintf(__('Save %s a year', 'fflmonkey-data-feed-for-woocommerce'), ConnectView::money((int) $plan['annual_saving_cents']));
    }

    /**
     * The free trial, as the badge beside the choice's heading says it.
     *
     * @param int $trialDays The number of days the free trial lasts.
     *
     * @return string "15-day free trial included".
     */
    public static function trialIncluded(int $trialDays): string {

        /* translators: %d: the number of days the free trial lasts. */
        return sprintf(_n('%d-day free trial included', '%d-day free trial included', $trialDays, 'fflmonkey-data-feed-for-woocommerce'), $trialDays);
    }

    /**
     * The free trial, as the badge beside the choice's heading says it when only the yearly plan carries it.
     *
     * @param int $trialDays The number of days the free trial lasts.
     *
     * @return string "15-day free trial on the yearly plan".
     */
    public static function trialOnYearly(int $trialDays): string {

        /* translators: %d: the number of days the free trial lasts. */
        return sprintf(_n('%d-day free trial on the yearly plan', '%d-day free trial on the yearly plan', $trialDays, 'fflmonkey-data-feed-for-woocommerce'), $trialDays);
    }

    /**
     * The order summary's line for the first charge.
     *
     * @param string $trialEnds The day the trial ends, as words, or empty.
     *
     * @return string "First charge on 23 October 2026".
     */
    public static function firstCharge(string $trialEnds): string {

        if ($trialEnds === '') {
            return __('First charge, after the trial', 'fflmonkey-data-feed-for-woocommerce');
        }

        /* translators: %s: the date the first charge is taken. */
        return sprintf(__('First charge on %s', 'fflmonkey-data-feed-for-woocommerce'), $trialEnds);
    }

    /**
     * The button's label.
     *
     * @param bool $isYear Whether the chosen plan is billed yearly.
     * @param int $trialDays The number of days the free trial lasts, or 0.
     *
     * @return string The label, in the store's language.
     */
    public static function buttonLabel(bool $isYear, int $trialDays): string {

        if ($trialDays > 0) {
            /* translators: %d: the number of days the free trial lasts. */
            return sprintf(_n('Start my %d-day free trial', 'Start my %d-day free trial', $trialDays, 'fflmonkey-data-feed-for-woocommerce'), $trialDays);
        }

        return $isYear ? __('Subscribe yearly', 'fflmonkey-data-feed-for-woocommerce') : __('Subscribe monthly', 'fflmonkey-data-feed-for-woocommerce');
    }

    /**
     * The day the trial ends and the first charge is taken, as words.
     *
     * @param string $trialEnds The day, YYYY-MM-DD, or empty.
     *
     * @return string "23 October 2026", or empty.
     */
    public static function trialEnds(string $trialEnds): string {

        if ($trialEnds === '') {
            return '';
        }

        return (string) wp_date('j F Y', (int) strtotime($trialEnds . ' 12:00:00 UTC'), new DateTimeZone('UTC'));
    }
}
