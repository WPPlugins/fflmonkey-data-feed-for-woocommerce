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

namespace Fflmonkey\Feed\Admin\Orders\Compliance;

use WC_Order;
use WC_Order_Item_Product;
use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Admin\Orders\OrderLines;
use Fflmonkey\Feed\Admin\Orders\Sourcing\OrderShipTo;

/**
 * An order's compliance notice: its catalogue lines, the state it ships to, and what the backend says about them there. Worked out once a request per order.
 */
final class OrderCompliance {

    /**
     * @readonly
     *
     * @var ComplianceLookup
     */
    private $lookup;

    /**
     * Each order's notice this request, by order id; null when it has none.
     *
     * @var array<int, array<string, mixed>|null>
     */
    private $notices = [];

    /**
     * Wires the reader.
     *
     * @param Settings $settings Where the backend connection comes from.
     */
    public function __construct(Settings $settings) {

        $this->lookup = new ComplianceLookup($settings);
    }

    /**
     * The order's notice, or null when nothing in it is restricted in the state it ships to, or that is not known.
     *
     * @param WC_Order $order The order.
     *
     * @return array{state: string, state_name: string, lead: string, note: string, products: list<array{name: string, line: string, law: string}>, item_ids: list<int>}|null The notice.
     */
    public function notice(WC_Order $order): ?array {

        $orderId = (int) $order->get_id();

        if (!array_key_exists($orderId, $this->notices)) {
            $this->notices[$orderId] = $this->build($order);
        }

        return $this->notices[$orderId];
    }

    /**
     * Works the notice out: the state, the lines, and the answer for them.
     *
     * @param WC_Order $order The order.
     *
     * @return array<string, mixed>|null The notice.
     */
    private function build(WC_Order $order): ?array {

        $state = ComplianceQuery::state(OrderShipTo::read($order)['address_state']);
        $lines = self::lines($order);

        if ($state === null || $lines === []) {
            return null;
        }

        return ComplianceNotice::build($state, $lines, $this->lookup->forState(array_column($lines, 'canonical_id'), $state));
    }

    /**
     * The order's lines that came from the catalogue, each with its catalog id.
     *
     * @param WC_Order $order The order.
     *
     * @return list<array{item_id: int, name: string, canonical_id: int}> The lines.
     */
    private static function lines(WC_Order $order): array {

        $lines = [];

        foreach ($order->get_items() as $itemId => $item) {
            if (!$item instanceof WC_Order_Item_Product) {
                continue;
            }

            $productId = OrderLines::syncedProductId($item);
            $canonical = $productId === 0 ? 0 : (int) get_post_meta($productId, '_fflmonkey_canonical_id', true);

            if ($canonical > 0) {
                $lines[] = ['item_id' => (int) $itemId, 'name' => $item->get_name(), 'canonical_id' => $canonical];
            }
        }

        return $lines;
    }
}
