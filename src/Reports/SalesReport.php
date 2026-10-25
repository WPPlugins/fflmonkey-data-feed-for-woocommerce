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

namespace Fflmonkey\Feed\Reports;

use InvalidArgumentException;

/**
 * This store's sales of FFL Monkey products over a period, added up inside WordPress.
 */
final class SalesReport {

    /** Prefix of every transient a report is cached under. */
    public const CACHE_PREFIX = 'fflmonkey_feed_sales_';

    /**
     * @readonly
     *
     * @var ProductLookup
     */
    private $products;

    /**
     * @readonly
     *
     * @var PaidOrders
     */
    private $orders;

    /**
     * Creates a report with its own product lookup, shared by every period it reads.
     */
    private function __construct() {

        $this->products = new ProductLookup();
        $this->orders   = new PaidOrders();
    }

    /**
     * Reports one calendar month, with the month before it for comparison.
     *
     * @param string $month The month, as 2026-10.
     *
     * @return array<string, mixed> The month's totals, days, states, departments, top sellers, the previous month and the first month with orders.
     *
     * @throws InvalidArgumentException When the month is malformed or has not started.
     */
    public static function forMonth(string $month): array {

        return (new self())->monthReport($month, true);
    }

    /**
     * Reports the last few days up to today, for the WordPress Dashboard widget.
     *
     * @param int $days How many days, from 1 to 31.
     *
     * @return array{total: float, orders: int, daily: list<float>} The total, the order count and each day's sales.
     */
    public static function lastDays(int $days = 7): array {

        $days     = max(1, min(31, $days));
        $cacheKey = self::CACHE_PREFIX . 'last_' . $days;
        $cached   = get_transient($cacheKey);

        if (is_array($cached)) {
            return $cached;
        }

        $period  = ReportPeriod::lastDays($days, current_datetime(), wp_timezone());
        $summary = (new self())->tally($period)->summary();
        $report  = ['total' => $summary['total'], 'orders' => $summary['orders'], 'daily' => $summary['daily']];

        set_transient($cacheKey, $report, 10 * MINUTE_IN_SECONDS);

        return $report;
    }

    /**
     * Reports one month from the cache, or adds it up and caches it.
     *
     * @param string $month The month, as 2026-10.
     * @param bool $withPrevious Whether to include the previous month and the first month with orders.
     *
     * @return array<string, mixed> The month's report.
     *
     * @throws InvalidArgumentException When the month is malformed or has not started.
     */
    private function monthReport(string $month, bool $withPrevious): array {

        $period   = ReportPeriod::month($month, current_datetime(), wp_timezone());
        $cacheKey = self::CACHE_PREFIX . $month . ($withPrevious ? '' : '_bare');
        $cached   = get_transient($cacheKey);

        if (is_array($cached) && ($cached['through'] ?? null) === $period->daysCounted()) {
            return $cached;
        }

        $report = $this->periodReport($period);

        if ($withPrevious) {
            $report['previous']    = $this->previousMonthSummary($period);
            $report['first_month'] = $this->firstMonth();
        }

        set_transient($cacheKey, $report, $period->isRunning() ? 10 * MINUTE_IN_SECONDS : DAY_IN_SECONDS);

        return $report;
    }

    /**
     * Shapes a period's tally into the report the screens read.
     *
     * @param ReportPeriod $period The days the report covers.
     *
     * @return array<string, mixed> The period, its currency and its tally, with no previous month yet.
     */
    private function periodReport(ReportPeriod $period): array {

        $header = [
            'month'         => $period->label(),
            'days_in_month' => $period->daysInMonth(),
            'through'       => $period->daysCounted(),
            'currency'      => function_exists('get_woocommerce_currency') ? get_woocommerce_currency() : 'USD',
        ];

        return $header + $this->tally($period)->summary() + ['previous' => null, 'first_month' => null];
    }

    /**
     * Adds up every paid order created in the period.
     *
     * @param ReportPeriod $period The days to add up.
     *
     * @return SalesTally The period's tally.
     */
    private function tally(ReportPeriod $period): SalesTally {

        $tally = new SalesTally($period->daysCounted(), $this->products, $this->usStateNames());

        foreach ($this->orders->createdBetween($period->start(), $period->end()) as $order) {
            $dayIndex = $period->dayIndexOf($order->get_date_created());

            if ($dayIndex === null) {
                continue;
            }

            $tally->addOrder($order, $dayIndex);
        }

        return $tally;
    }

    /**
     * Summarises the month before the period, for comparison.
     *
     * @param ReportPeriod $period The month being reported.
     *
     * @return array{month: string, total: float, same_days_total: float, departments: list<array{name: string, sales: float}>}|null The previous month, or null when it cannot be reported.
     */
    private function previousMonthSummary(ReportPeriod $period): ?array {

        $previousMonth = $period->previousMonth();

        try {
            $previous = $this->monthReport($previousMonth, false);
        } catch (InvalidArgumentException $exception) {
            return null;
        }

        return [
            'month'           => $previousMonth,
            'total'           => $previous['total'],
            'same_days_total' => round(array_sum(array_slice($previous['daily'], 0, $period->daysCounted())), 2),
            'departments'     => array_map([self::class, 'departmentSales'], $previous['departments']),
        ];
    }

    /**
     * Reads the month of the store's first paid order, cached for a day.
     *
     * @return string|null The month, as 2026-10, or null when the store has no paid order.
     */
    private function firstMonth(): ?string {

        $cacheKey = self::CACHE_PREFIX . 'first_month';
        $cached   = get_transient($cacheKey);

        if (is_string($cached)) {
            return $cached === '' ? null : $cached;
        }

        $month = $this->orders->firstMonth(wp_timezone());

        set_transient($cacheKey, $month ?? '', DAY_IN_SECONDS);

        return $month;
    }

    /**
     * Reads WooCommerce's names for the US states.
     *
     * @return array<string, string> State names keyed by their two-letter code.
     */
    private function usStateNames(): array {

        if (!function_exists('WC') || !WC()->countries) {
            return [];
        }

        $stateNames = WC()->countries->get_states('US');

        return is_array($stateNames) ? $stateNames : [];
    }

    /**
     * Keeps a department's name and sales, for the previous month's comparison.
     *
     * @param array{name: string, sales: float} $department A department row from a report.
     *
     * @return array{name: string, sales: float} The department's name and sales.
     */
    private static function departmentSales(array $department): array {

        return ['name' => $department['name'], 'sales' => $department['sales']];
    }
}
