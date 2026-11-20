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

namespace Fflmonkey\Feed\Catalog\Attributes;

/**
 * The attributes the backend files as storefront filters, by slug, with their names and the list's version.
 */
final class FilterList {

    /** WooCommerce's longest attribute slug. */
    public const MAX_SLUG_LENGTH = 28;

    /** WooCommerce's longest attribute label. */
    private const MAX_NAME_LENGTH = 200;

    /**
     * @readonly
     *
     * @var string
     */
    private $version;

    /**
     * @readonly
     *
     * @var array<string, string>
     */
    private $names;

    /**
     * Holds a version and the names by slug, in order.
     *
     * @param string $version The list's version, or '' when no list is known.
     * @param array<string, string> $names Name by slug.
     */
    private function __construct(string $version, array $names) {

        $this->version = $version;
        $this->names   = $names;
    }

    /**
     * No list known: every attribute stays local.
     *
     * @return self The empty, unknown list.
     */
    public static function none(): self {

        return new self('', []);
    }

    /**
     * Reads `GET /catalog/attributes`, keeping only the filters a store can make.
     *
     * @param mixed $decoded The decoded answer.
     *
     * @return self The list; an answer with no `filters` array reads as no list.
     */
    public static function fromResponse($decoded): self {

        if (!is_array($decoded) || !isset($decoded['filters']) || !is_array($decoded['filters'])) {
            return self::none();
        }

        $names = self::names($decoded['filters']);

        $version = $decoded['version'] ?? null;

        if (!is_string($version) || $version === '') {
            $version = sha1((string) json_encode(self::rows($names)));
        }

        return new self($version, $names);
    }

    /**
     * Reads the copy kept in the option, in the shape toArray() wrote.
     *
     * @param mixed $stored The option's value.
     *
     * @return self The list, or none for anything else.
     */
    public static function fromStored($stored): self {

        return self::fromResponse($stored);
    }

    /**
     * The same filters under another version.
     *
     * @param string $version The version.
     *
     * @return self The list.
     */
    public function withVersion(string $version): self {

        return new self($version, $this->names);
    }

    /**
     * The shape kept in the option.
     *
     * @return array{version: string, filters: list<array{slug: string, name: string}>} The list.
     */
    public function toArray(): array {

        return ['version' => $this->version, 'filters' => self::rows($this->names)];
    }

    /**
     * The list's version.
     *
     * @return string The version, or '' when no list is known.
     */
    public function version(): string {

        return $this->version;
    }

    /**
     * Whether a list was read at all.
     *
     * @return bool False for none().
     */
    public function isKnown(): bool {

        return $this->version !== '';
    }

    /**
     * Whether an attribute is a filter.
     *
     * @param string $slug The attribute's slug.
     *
     * @return bool True when the store files it as a global attribute.
     */
    public function isFilter(string $slug): bool {

        return isset($this->names[$slug]);
    }

    /**
     * A filter's name.
     *
     * @param string $slug The attribute's slug.
     *
     * @return string|null The name, or null when it is not a filter.
     */
    public function name(string $slug): ?string {

        return $this->names[$slug] ?? null;
    }

    /**
     * The filters' slugs, in order.
     *
     * @return list<string> The slugs.
     */
    public function slugs(): array {

        return array_keys($this->names);
    }

    /**
     * The usable entries of a `filters` array, by slug.
     *
     * @param array<mixed> $filters The entries as sent.
     *
     * @return array<string, string> Name by slug, first occurrence kept.
     */
    private static function names(array $filters): array {

        $names = [];

        foreach ($filters as $filter) {
            if (!is_array($filter)) {
                continue;
            }

            $slug = $filter['slug'] ?? null;
            $name = $filter['name'] ?? null;

            if (!self::isUsableSlug($slug) || !is_string($name) || trim($name) === '' || isset($names[$slug])) {
                continue;
            }

            $names[$slug] = function_exists('mb_substr') ? mb_substr(trim($name), 0, self::MAX_NAME_LENGTH) : substr(trim($name), 0, self::MAX_NAME_LENGTH);
        }

        return $names;
    }

    /**
     * Whether a slug can name a WooCommerce attribute.
     *
     * @param mixed $slug The slug as sent.
     *
     * @return bool True for lowercase letters, digits and dashes, at most MAX_SLUG_LENGTH long.
     */
    private static function isUsableSlug($slug): bool {

        return is_string($slug)
            && strlen($slug) <= self::MAX_SLUG_LENGTH
            && preg_match('/^[a-z0-9][a-z0-9-]*$/', $slug) === 1;
    }

    /**
     * The names as `{slug, name}` rows.
     *
     * @param array<string, string> $names Name by slug.
     *
     * @return list<array{slug: string, name: string}> The rows, in order.
     */
    private static function rows(array $names): array {

        $rows = [];

        foreach ($names as $slug => $name) {
            $rows[] = ['slug' => (string) $slug, 'name' => $name];
        }

        return $rows;
    }
}
