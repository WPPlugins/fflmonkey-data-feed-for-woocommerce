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

use Fflmonkey\Feed\Support\PluginLog;

/**
 * Our category tree as this store last saw it: cached for an hour, with the last good copy kept for when a fetch fails.
 */
final class CategoryNameResolver {

    public const TRANSIENT = 'fflmonkey_feed_category_names';

    /** The last good tree: `{mode, version, categories, fetched_at}`. Not autoloaded. */
    public const OPTION_TREE = 'fflmonkey_feed_category_tree';

    private const TTL = HOUR_IN_SECONDS;

    /** How long a failed fetch is remembered before the next one is tried. */
    private const RETRY_AFTER_FAILURE = 5 * MINUTE_IN_SECONDS;

    /**
     * @readonly
     *
     * @var BackendClient
     */
    private $client;

    /**
     * The tree for this request.
     *
     * @var CategoryTree|null
     */
    private $tree;

    /**
     * Wires the read API.
     *
     * @param BackendClient $client The catalog read API.
     */
    public function __construct(BackendClient $client) {

        $this->client = $client;
    }

    /**
     * The display name of a category.
     *
     * @param string $slug The backend's dot-namespaced slug.
     *
     * @return string|null The name, or null when the tree does not know the slug.
     */
    public function nameFor(string $slug): ?string {

        $row = $this->tree()->rows[$slug] ?? null;

        return $row === null ? null : $row['name'];
    }

    /**
     * The `mapped_to` slug of a category: null for ours, an empty string for "do not import", a slug for the store's own term.
     *
     * @param string $slug The backend's dot-namespaced slug.
     *
     * @return string|null The placement.
     */
    public function mappedTo(string $slug): ?string {

        return $this->tree()->rows[$slug]['mapped_to'] ?? null;
    }

    /**
     * The term id of a category's placement, in `store` mode.
     *
     * @param string $slug The backend's dot-namespaced slug.
     *
     * @return int|null The term id, or null when there is none.
     */
    public function mappedTermId(string $slug): ?int {

        return $this->tree()->rows[$slug]['mapped_term_id'] ?? null;
    }

    /**
     * The store's category mode.
     *
     * @return string `ours` or `store`.
     */
    public function mode(): string {

        return $this->tree()->mode;
    }

    /**
     * The version of the tree's answers.
     *
     * @return string|null The version, or null when the tree carries none.
     */
    public function version(): ?string {

        return $this->tree()->version;
    }

    /**
     * Every category by slug.
     *
     * @return array<string, array{name:string, mapped_to:?string, mapped_term_id:?int, parent:?string}> Slug to row.
     */
    public function all(): array {

        return $this->tree()->rows;
    }

    /**
     * The tree to file against: fresh within the hour, else the last good one. Never fails a product write.
     *
     * @return CategoryTree The tree, empty when none was ever fetched.
     */
    public function tree(): CategoryTree {

        if ($this->tree !== null) {
            return $this->tree;
        }

        $cached = get_transient(self::TRANSIENT);

        if (is_array($cached)) {
            return $this->tree = self::fromCache($cached);
        }

        try {
            return $this->tree = $this->fetchAndKeep();
        } catch (BackendException $exception) {
            return $this->tree = $this->afterFailure($exception);
        }
    }

    /**
     * Fetches now, past the hour's cache, and keeps the result.
     *
     * @return CategoryTree The fresh tree.
     *
     * @throws BackendException When there is no fresh, non-empty tree; the last good one stays in place.
     */
    public function refresh(): CategoryTree {

        try {
            return $this->tree = $this->fetchAndKeep();
        } catch (BackendException $exception) {
            $this->tree = $this->afterFailure($exception);

            throw $exception;
        }
    }

    /**
     * Makes the next lookup ask the backend again. The last good tree is kept.
     *
     * @return void
     */
    public static function flush(): void {

        delete_transient(self::TRANSIENT);
    }

    /**
     * The tree the transient holds. A bare `slug => row` map, which an older copy of the plugin cached, reads as `ours` with no version.
     *
     * @param array<array-key,mixed> $cached What the transient holds.
     *
     * @return CategoryTree The tree.
     */
    private static function fromCache(array $cached): CategoryTree {

        if (is_string($cached['mode'] ?? null) && is_array($cached['categories'] ?? null)) {
            return CategoryTree::fromStored(
                $cached['mode'],
                is_string($cached['version'] ?? null) ? $cached['version'] : null,
                $cached['categories']
            );
        }

        return CategoryTree::fromStored(CategoryTree::MODE_OURS, null, $cached);
    }

    /**
     * Fetches the tree and writes it to the option and the transient.
     *
     * @return CategoryTree The fetched tree.
     *
     * @throws BackendException When the fetch fails or answers no categories.
     */
    private function fetchAndKeep(): CategoryTree {

        $tree = $this->client->fetchCategories();

        if ($tree->isEmpty()) {
            throw BackendException::permanent('Categories response has no categories.');
        }

        update_option(self::OPTION_TREE, $tree->toStored() + ['fetched_at' => gmdate('c')], false);
        set_transient(self::TRANSIENT, $tree->toStored(), self::TTL);

        return $tree;
    }

    /**
     * The last good tree, or an empty one, remembered briefly so a down backend is asked once rather than once per product.
     *
     * @param BackendException $exception What the fetch raised.
     *
     * @return CategoryTree The tree to serve meanwhile.
     */
    private function afterFailure(BackendException $exception): CategoryTree {

        PluginLog::write(
            'info',
            'Category tree unavailable, using the last good copy or derived names: ' . $exception->getMessage(),
            $exception->reference()
        );

        $stored = get_option(self::OPTION_TREE, []);
        $last   = is_array($stored) && is_array($stored['categories'] ?? null)
            ? CategoryTree::fromStored(
                is_string($stored['mode'] ?? null) ? $stored['mode'] : CategoryTree::MODE_OURS,
                is_string($stored['version'] ?? null) ? $stored['version'] : null,
                $stored['categories']
            )
            : CategoryTree::empty();

        set_transient(self::TRANSIENT, $last->toStored(), self::RETRY_AFTER_FAILURE);

        return $last;
    }
}
