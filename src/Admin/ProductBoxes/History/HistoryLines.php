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
 * A product's history as the lines the Log tab says, newest first: which sentence each entry is and the facts it names, decided as the merchant's product page decides them. Pure.
 */
final class HistoryLines {

    /** The kinds of entry the log knows how to say. */
    private const KINDS = ['store', 'distributor', 'catalog_edit', 'added'];

    /**
     * The lines, one per entry the log knows how to say; anything else is skipped.
     *
     * @param mixed $entries The history's entries, newest first.
     *
     * @return list<array{at: string, what: array<string,mixed>, why: array{reason: string, setting: array{key: string, value: mixed}|null}|null}> Each line's time, sentence and, for a store change, its reason.
     */
    public static function fromEntries($entries): array {

        if (!is_array($entries)) {
            return [];
        }

        $lines = [];

        foreach ($entries as $entry) {
            if (!self::isEntry($entry)) {
                continue;
            }

            $lines[] = [
                'at'   => $entry['at'],
                'what' => self::what($entry),
                'why'  => $entry['kind'] === 'store' ? StoreLine::why($entry) : null,
            ];
        }

        return $lines;
    }

    /**
     * Which sentence an entry is.
     *
     * @param array<string,mixed> $entry The entry.
     *
     * @return array<string,mixed> `say` names the sentence; the rest are its facts.
     */
    private static function what(array $entry): array {

        switch ($entry['kind']) {
            case 'store':
                return StoreLine::what($entry);
            case 'distributor':
                return DistributorLine::what($entry);
            case 'catalog_edit':
                return CatalogLine::what($entry);
            default:
                return ['say' => 'added'];
        }
    }

    /**
     * Whether a value is an entry the log knows how to say: a known kind and a time.
     *
     * @param mixed $entry The value.
     *
     * @return bool True when it is.
     */
    private static function isEntry($entry): bool {

        return is_array($entry) && is_string($entry['at'] ?? null) && in_array($entry['kind'] ?? null, self::KINDS, true);
    }
}
