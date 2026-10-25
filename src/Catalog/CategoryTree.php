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

namespace Fflmonkey\Feed\Catalog;

/**
 * `GET /catalog/categories` as read: the category mode, the version of the store's answers, and where each of our categories goes.
 */
final class CategoryTree {

    /**
     * @readonly
     *
     * @var string
     */
    public $mode;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $version;

    /**
     * Slug => row, in the order the backend sent them (parents first).
     *
     * @var array<string, array{name: string, mapped_to: ?string, mapped_term_id: ?int, parent: ?string}>
     *
     * @readonly
     */
    public $rows;

    public const MODE_OURS  = 'ours';
    public const MODE_STORE = 'store';

    /**
     * @param string $mode `ours` or `store`.
     * @param string|null $version The version of the store's answers, or null.
     * @param array<string, array{name:string, mapped_to:?string, mapped_term_id:?int, parent:?string}> $rows Slug => row, parents first.
     */
    public function __construct(string $mode, ?string $version, array $rows) {

        $this->mode    = $mode;
        $this->version = $version;
        $this->rows    = $rows;
    }

    /**
     * No tree at all: `ours`, no version, no rows.
     *
     * @return self The empty tree.
     */
    public static function empty(): self {

        return new self(self::MODE_OURS, null, []);
    }

    /**
     * The tree in the endpoint's decoded body; an older backend's answer reads as `ours` with no version.
     *
     * @param array<string,mixed> $decoded The decoded body.
     *
     * @return self The tree.
     */
    public static function fromResponse(array $decoded): self {

        $categories = is_array($decoded['categories'] ?? null) ? $decoded['categories'] : [];

        return new self(
            CategoryTreeReader::mode($decoded['category_mode'] ?? null),
            CategoryTreeReader::version($decoded['version'] ?? null),
            CategoryTreeReader::rows($categories, true)
        );
    }

    /**
     * The tree as {@see toStored()} wrote it, or from any older cache shape.
     *
     * @param string $mode The stored mode.
     * @param string|null $version The stored version.
     * @param array<array-key,mixed> $rows The stored rows: a `slug => name` map, `slug => {name, mapped_to}`, or the full rows.
     *
     * @return self The tree.
     */
    public static function fromStored(string $mode, ?string $version, array $rows): self {

        return new self(
            CategoryTreeReader::mode($mode),
            CategoryTreeReader::version($version),
            CategoryTreeReader::rows($rows, false)
        );
    }

    /**
     * The tree as it is cached.
     *
     * @return array{mode:string, version:?string, categories:array<string,array<string,mixed>>} The mode, the version and the rows.
     */
    public function toStored(): array {

        return [
            'mode'       => $this->mode,
            'version'    => $this->version,
            'categories' => $this->rows,
        ];
    }

    /**
     * Whether the merchant chose their own categories.
     *
     * @return bool True in `store` mode.
     */
    public function isStore(): bool {

        return $this->mode === self::MODE_STORE;
    }

    /**
     * Whether the tree has no rows.
     *
     * @return bool True when empty.
     */
    public function isEmpty(): bool {

        return $this->rows === [];
    }

    /**
     * Where a product with this path goes in `store` mode: the placement of the deepest category on it that this tree knows.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return array{term_id:?int, slug:?string}|null The placement, or null when nothing on the path is known.
     */
    public function placementFor(array $path): ?array {

        foreach ($this->candidatesFor($path) as $slug) {
            $row = $this->rows[$slug] ?? null;

            if ($row === null) {
                continue;
            }

            return [
                'term_id' => $row['mapped_term_id'],
                'slug'    => $row['mapped_to'] === '' ? null : $row['mapped_to'],
            ];
        }

        return null;
    }

    /**
     * The slugs to try, deepest first, each once: the path from its leaf up, then the leaf's own dot prefixes.
     *
     * @param list<string> $path Cumulative dot-namespaced slugs, root first.
     *
     * @return list<string> The candidate slugs.
     */
    private function candidatesFor(array $path): array {

        $candidates = [];

        foreach (array_reverse($path) as $slug) {
            if (is_string($slug) && $slug !== '') {
                $candidates[] = $slug;
            }
        }

        $leaf = $candidates[0] ?? null;

        if ($leaf !== null) {
            $segments = explode('.', $leaf);

            while (count($segments) > 1) {
                array_pop($segments);
                $candidates[] = implode('.', $segments);
            }
        }

        return array_values(array_unique($candidates));
    }
}
