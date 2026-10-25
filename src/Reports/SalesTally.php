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

use WC_Order;
use WC_Order_Item_Product;

/**
 * Adds up our products' lines across a period's orders.
 */
final class SalesTally {

    private const MAX_DEPARTMENTS = 8;

    private const TOP_SELLERS = 6;

    /**
     * @readonly
     *
     * @var ProductLookup
     */
    private $products;

    /**
     * @readonly
     *
     * @var array<string, string>
     */
    private $stateNames;

    /** @var list<float> */
    private $dailySales;

    /** @var float */
    private $totalSales = 0.0;

    /** @var int */
    private $orderCount = 0;

    /** @var int */
    private $unitCount = 0;

    /** @var float */
    private $cost = 0.0;

    /** @var float */
    private $salesWithCost = 0.0;

    /** @var array<string, array{code: string, name: string, orders: int, sales: float}> */
    private $states = [];

    /** @var array<string, array{name: string, orders: int, sales: float, cost: float, cost_sales: float}> */
    private $departments = [];

    /** @var array<int, array{name: string, units: int, sales: float}> */
    private $topSellers = [];

    /**
     * Starts an empty tally for a period.
     *
     * @param int $daysCounted How many days the period counts.
     * @param ProductLookup $products Reads each sold product once.
     * @param array<string, string> $stateNames US state names keyed by their code.
     */
    public function __construct(int $daysCounted, ProductLookup $products, array $stateNames) {

        $this->dailySales = array_fill(0, $daysCounted, 0.0);
        $this->products   = $products;
        $this->stateNames = $stateNames;
    }

    /**
     * Adds an order's lines for our products, its state and its day.
     *
     * @param WC_Order $order A paid order.
     * @param int $dayIndex The day of the period it was created on.
     */
    public function addOrder(WC_Order $order, int $dayIndex): void {

        $orderSales       = 0.0;
        $orderDepartments = [];

        foreach ($order->get_items() as $item) {
            if (!$item instanceof WC_Order_Item_Product) {
                continue;
            }

            $department = $this->addLine($item);

            if ($department === null) {
                continue;
            }

            $orderSales += (float) $item->get_total();
            $orderDepartments[$department] = true;
        }

        if ($orderSales <= 0.0 && $orderDepartments === []) {
            return;
        }

        $this->orderCount++;
        $this->totalSales += $orderSales;
        $this->dailySales[$dayIndex] += $orderSales;

        foreach (array_keys($orderDepartments) as $department) {
            $this->departments[$department]['orders']++;
        }

        $this->addState($order, $orderSales);
    }

    /**
     * Rounds, sorts and folds the tally into the report's figures.
     *
     * @return array<string, mixed> Totals, days, states, departments and top sellers.
     */
    public function summary(): array {

        $departments = array_values($this->departments);
        usort($departments, [self::class, 'compareBySalesThenName']);

        $topSellers = array_values($this->topSellers);
        usort($topSellers, [self::class, 'compareBySalesThenName']);

        return [
            'total'       => round($this->totalSales, 2),
            'orders'      => $this->orderCount,
            'units'       => $this->unitCount,
            'cost'        => $this->salesWithCost > 0 ? round($this->cost, 2) : null,
            'cost_sales'  => round($this->salesWithCost, 2),
            'daily'       => array_map([self::class, 'roundMoney'], $this->dailySales),
            'states'      => array_values(array_map([self::class, 'roundStateRow'], $this->states)),
            'departments' => array_map([self::class, 'roundDepartmentRow'], $this->foldDepartments($departments)),
            'top'         => array_map([self::class, 'roundTopSellerRow'], array_slice($topSellers, 0, self::TOP_SELLERS)),
        ];
    }

    /**
     * Adds one order line when its product is ours.
     *
     * @param WC_Order_Item_Product $item The order line.
     *
     * @return string|null The line's department, or null when the product is not ours.
     */
    private function addLine(WC_Order_Item_Product $item): ?string {

        $productId = (int) $item->get_product_id();
        $product   = $this->products->describe($productId);

        if (!$product['isFeedProduct']) {
            return null;
        }

        $quantity   = (int) $item->get_quantity();
        $lineSales  = (float) $item->get_total();
        $department = $product['department'];

        $this->unitCount += $quantity;
        $this->addToDepartment($department, $lineSales, $product['cost'], $quantity);
        $this->addToTopSellers($productId, (string) $item->get_name(), $quantity, $lineSales);

        return $department;
    }

    /**
     * Adds a line's sales, and its cost when known, to its department.
     *
     * @param string $department The department's name.
     * @param float $lineSales The line's total after discounts.
     * @param float|null $unitCost The product's cost, or null when none is on file.
     * @param int $quantity How many were sold.
     */
    private function addToDepartment(string $department, float $lineSales, ?float $unitCost, int $quantity): void {

        if (!isset($this->departments[$department])) {
            $this->departments[$department] = ['name' => $department, 'orders' => 0, 'sales' => 0.0, 'cost' => 0.0, 'cost_sales' => 0.0];
        }

        $this->departments[$department]['sales'] += $lineSales;

        if ($unitCost === null) {
            return;
        }

        $this->cost += $unitCost * $quantity;
        $this->salesWithCost += $lineSales;
        $this->departments[$department]['cost'] += $unitCost * $quantity;
        $this->departments[$department]['cost_sales'] += $lineSales;
    }

    /**
     * Adds a line to its product's top-seller row.
     *
     * @param int $productId The product.
     * @param string $productName The name the order line carries.
     * @param int $quantity How many were sold.
     * @param float $lineSales The line's total after discounts.
     */
    private function addToTopSellers(int $productId, string $productName, int $quantity, float $lineSales): void {

        if (!isset($this->topSellers[$productId])) {
            $this->topSellers[$productId] = ['name' => $productName, 'units' => 0, 'sales' => 0.0];
        }

        $this->topSellers[$productId]['units'] += $quantity;
        $this->topSellers[$productId]['sales'] += $lineSales;
    }

    /**
     * Adds an order's sales to the US state it ships to.
     *
     * @param WC_Order $order The order.
     * @param float $orderSales The order's sales of our products.
     */
    private function addState(WC_Order $order, float $orderSales): void {

        $country = $order->get_shipping_country() ?: $order->get_billing_country();
        $state   = $order->get_shipping_state() ?: $order->get_billing_state();

        if ($country !== 'US' || $state === '') {
            return;
        }

        if (!isset($this->states[$state])) {
            $this->states[$state] = [
                'code'   => $state,
                'name'   => (string) ($this->stateNames[$state] ?? $state),
                'orders' => 0,
                'sales'  => 0.0,
            ];
        }

        $this->states[$state]['orders']++;
        $this->states[$state]['sales'] += $orderSales;
    }

    /**
     * Folds the departments past the eighth into one called Other.
     *
     * @param list<array{name: string, orders: int, sales: float, cost: float, cost_sales: float}> $departments The departments, sorted by sales.
     *
     * @return list<array{name: string, orders: int, sales: float, cost: float, cost_sales: float}> At most eight departments.
     */
    private function foldDepartments(array $departments): array {

        if (count($departments) <= self::MAX_DEPARTMENTS) {
            return $departments;
        }

        $kept  = array_slice($departments, 0, self::MAX_DEPARTMENTS - 1);
        $other = ['name' => __('Other', 'fflmonkey-data-feed-for-woocommerce'), 'orders' => 0, 'sales' => 0.0, 'cost' => 0.0, 'cost_sales' => 0.0];

        foreach (array_slice($departments, self::MAX_DEPARTMENTS - 1) as $department) {
            $other['orders'] += $department['orders'];
            $other['sales'] += $department['sales'];
            $other['cost'] += $department['cost'];
            $other['cost_sales'] += $department['cost_sales'];
        }

        $kept[] = $other;

        return $kept;
    }

    /**
     * Orders rows by sales, highest first, then by name so equal rows keep their place.
     *
     * @param array{name: string, sales: float} $first One row.
     * @param array{name: string, sales: float} $second The other row.
     *
     * @return int Negative when the first comes first, positive when the second does.
     */
    private static function compareBySalesThenName(array $first, array $second): int {

        return ($second['sales'] <=> $first['sales']) ?: strcmp($first['name'], $second['name']);
    }

    /**
     * Rounds an amount to cents.
     *
     * @param float $amount The amount.
     *
     * @return float The amount to two decimals.
     */
    private static function roundMoney(float $amount): float {

        return round($amount, 2);
    }

    /**
     * Rounds a state row's sales to cents.
     *
     * @param array{code: string, name: string, orders: int, sales: float} $state The state row.
     *
     * @return array{code: string, name: string, orders: int, sales: float} The row, rounded.
     */
    private static function roundStateRow(array $state): array {

        $state['sales'] = round($state['sales'], 2);

        return $state;
    }

    /**
     * Rounds a department row, leaving its cost null when none of its sales had one.
     *
     * @param array{name: string, orders: int, sales: float, cost: float, cost_sales: float} $department The department row.
     *
     * @return array{name: string, orders: int, sales: float, cost: ?float, cost_sales: float} The row, rounded.
     */
    private static function roundDepartmentRow(array $department): array {

        return [
            'name'       => $department['name'],
            'orders'     => $department['orders'],
            'sales'      => round($department['sales'], 2),
            'cost'       => $department['cost_sales'] > 0 ? round($department['cost'], 2) : null,
            'cost_sales' => round($department['cost_sales'], 2),
        ];
    }

    /**
     * Rounds a top-seller row's sales to cents.
     *
     * @param array{name: string, units: int, sales: float} $topSeller The top-seller row.
     *
     * @return array{name: string, units: int, sales: float} The row, rounded.
     */
    private static function roundTopSellerRow(array $topSeller): array {

        return [
            'name'  => $topSeller['name'],
            'units' => $topSeller['units'],
            'sales' => round($topSeller['sales'], 2),
        ];
    }
}
