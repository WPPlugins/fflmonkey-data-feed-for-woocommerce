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

namespace Fflmonkey\Feed\Admin\ProductBoxes\History;

/**
 * One distributor's offer as the log says it: its first offer, or what moved since its last one. Pure.
 */
final class DistributorLine {

    /** The offer's figures in the order a line names them. */
    private const FIELDS = ['cost', 'map', 'msrp', 'stock'];

    /**
     * Which sentence a distributor's offer is.
     *
     * @param array<string,mixed> $entry The distributor entry.
     *
     * @return array<string,mixed> `say` names the sentence; the rest are its facts.
     */
    public static function what(array $entry): array {

        $distributor = self::name($entry);
        $now         = self::state($entry);

        if (!is_array($entry['previous'] ?? null)) {
            return ['say' => 'distributor_first', 'distributor' => $distributor] + $now;
        }

        $before  = self::state($entry['previous']);
        $changes = [];

        foreach (self::FIELDS as $field) {
            if ($now[$field] !== $before[$field]) {
                $changes[] = ['field' => $field, 'from' => $before[$field], 'to' => $now[$field]];
            }
        }

        if ($changes === []) {
            return ['say' => 'distributor_again', 'distributor' => $distributor];
        }

        return ['say' => 'distributor_changed', 'distributor' => $distributor, 'changes' => $changes];
    }

    /**
     * An offer's figures as an entry or its `previous` carries them.
     *
     * @param array<string,mixed> $state The figures.
     *
     * @return array{cost: ?string, map: ?string, msrp: ?string, stock: int} The figures, read.
     */
    private static function state(array $state): array {

        return [
            'cost'  => self::money($state['cost'] ?? null),
            'map'   => self::money($state['map'] ?? null),
            'msrp'  => self::money($state['msrp'] ?? null),
            'stock' => (int) ($state['stock'] ?? 0),
        ];
    }

    /**
     * The distributor an entry names.
     *
     * @param array<string,mixed> $entry The entry.
     *
     * @return string Its name, or its slug when it has none.
     */
    private static function name(array $entry): string {

        $distributor = is_array($entry['distributor'] ?? null) ? $entry['distributor'] : [];

        if (is_string($distributor['name'] ?? null) && $distributor['name'] !== '') {
            return $distributor['name'];
        }

        return is_string($distributor['slug'] ?? null) ? $distributor['slug'] : '';
    }

    /**
     * Money as the wire carries it: a decimal string, else nothing.
     *
     * @param mixed $value The value.
     *
     * @return string|null The decimal string, or null.
     */
    private static function money($value): ?string {

        return is_string($value) && $value !== '' ? $value : null;
    }
}
