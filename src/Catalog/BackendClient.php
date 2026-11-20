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

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped

use Fflmonkey\Feed\Support\Settings;
use Fflmonkey\Feed\Catalog\Backend\ErrorBody;
use Fflmonkey\Feed\Catalog\Backend\BackendUrl;
use Fflmonkey\Feed\Catalog\Attributes\FilterList;
use Fflmonkey\Feed\Catalog\Backend\BackendRequest;
use Fflmonkey\Feed\Catalog\Backend\ResponseDecoder;

/**
 * The catalog read API: what this licence fetches from the backend, and what it tells the backend about the store.
 */
final class BackendClient {

    /** The contract caps `ids` at 500 per call. */
    public const MAX_IDS_PER_REQUEST = 500;

    private const READ_TIMEOUT_SECONDS = 20;

    private const HEARTBEAT_TIMEOUT_SECONDS = 15;

    /** Short: it runs inline after a claim, while the merchant waits for the screens. */
    private const STORE_CATEGORIES_TIMEOUT_SECONDS = 10;

    private const UNSEAL_TIMEOUT_SECONDS = 15;

    private const NOT_CONFIGURED = 'Backend connection is not configured.';

    /**
     * @readonly
     *
     * @var Settings
     */
    private $settings;

    /**
     * @readonly
     *
     * @var BackendUrl
     */
    private $url;

    /**
     * @readonly
     *
     * @var BackendRequest
     */
    private $request;

    /**
     * @readonly
     *
     * @var ResponseDecoder
     */
    private $decoder;

    /**
     * Wires the client for the configured backend and licence.
     *
     * @param Settings $settings Where the backend URL, the licence id and the API token come from.
     */
    public function __construct(Settings $settings) {

        $this->settings = $settings;
        $this->url      = new BackendUrl($settings);
        $this->request  = new BackendRequest($settings);
        $this->decoder  = new ResponseDecoder(new ErrorBody());
    }

    /**
     * Products by canonical id, fetched in chunks of at most MAX_IDS_PER_REQUEST.
     *
     * @param list<int> $ids Canonical ids; duplicates and non-positive ids are dropped.
     *
     * @return list<array<string,mixed>> Raw product payloads, ready for ProductMapper.
     *
     * @throws BackendException When the connection is not configured or a request fails.
     */
    public function fetchProductsByIds(array $ids): array {

        $ids = $this->positiveUnique($ids);

        if ($ids === []) {
            return [];
        }

        $this->assertConfigured('Backend connection is not configured (need backend URL, license id and API token).');

        $products = [];

        foreach (array_chunk($ids, self::MAX_IDS_PER_REQUEST) as $chunk) {
            foreach ($this->catalogProducts(['ids' => implode(',', $chunk)]) as $product) {
                $products[] = $product;
            }
        }

        return $products;
    }

    /**
     * One page of the catalog walk: visible products only.
     *
     * @param int $cursor Where the page starts; never below 0.
     * @param int $limit Products per page, 1 to 1000.
     *
     * @return CatalogPage The page.
     *
     * @throws BackendException When the connection is not configured or the request fails.
     */
    public function fetchCatalogPage(int $cursor = 0, int $limit = 100): CatalogPage {

        $this->assertConfigured(self::NOT_CONFIGURED);

        return CatalogPage::fromResponse($this->get('/catalog', [
            'cursor' => max(0, $cursor),
            'limit'  => max(1, min(1000, $limit)),
        ]));
    }

    /**
     * Events after a cursor, for catching up. Not a catalog snapshot: seeding a store is fetchCatalogPage().
     *
     * @param string $since The cursor to read after.
     * @param int $limit Events per page, 1 to 500.
     *
     * @return array{events:list<array<string,mixed>>,next_cursor:int|null,has_more:bool} The events and where the next page starts.
     *
     * @throws BackendException When the connection is not configured or the request fails.
     */
    public function fetchEvents(string $since, int $limit = 200): array {

        $this->assertConfigured(self::NOT_CONFIGURED);

        $decoded = $this->get('/events', [
            'since' => $since,
            'limit' => max(1, min(500, $limit)),
        ]);
        $nextCursor = $decoded['next_cursor'] ?? null;

        return [
            'events'      => $this->arrayRows((array) ($decoded['events'] ?? [])),
            'next_cursor' => is_numeric($nextCursor) ? (int) $nextCursor : null,
            'has_more'    => (bool) ($decoded['has_more'] ?? false),
        ];
    }

    /**
     * Check in with the backend: report where this store is, and learn how far behind it is.
     *
     * @param array<string,mixed> $payload The store's state.
     *
     * @return array<string,mixed> The backend's answer, with `latest_cursor`, `events_behind` and `catalog_total`.
     *
     * @throws BackendException When the connection is not configured or the request fails.
     */
    public function sendHeartbeat(array $payload): array {

        $this->assertConfigured(self::NOT_CONFIGURED);

        $url = $this->url->build('/heartbeat');

        return $this->decoder->decode($this->request->post($url, $payload, self::HEARTBEAT_TIMEOUT_SECONDS), $url);
    }

    /**
     * Our category tree, this store's category mode and version, and where each category goes.
     *
     * @return CategoryTree The tree.
     *
     * @throws BackendException When the connection is not configured, the request fails or the answer has no categories.
     */
    public function fetchCategories(): CategoryTree {

        $this->assertConfigured(self::NOT_CONFIGURED);

        $decoded = $this->get('/catalog/categories');

        if (!isset($decoded['categories']) || !is_array($decoded['categories'])) {
            throw BackendException::permanent('Categories response has no "categories" array.');
        }

        return CategoryTree::fromResponse($decoded);
    }

    /**
     * The attributes this store files as storefront filters, with their names and the list's version.
     *
     * @return FilterList The list; none when the backend predates it (a 404).
     *
     * @throws BackendException When the connection is not configured or the request fails otherwise.
     */
    public function fetchFilterAttributes(): FilterList {

        $this->assertConfigured(self::NOT_CONFIGURED);

        try {
            return FilterList::fromResponse($this->get('/catalog/attributes'));
        } catch (BackendException $exception) {
            if ($exception->status() === 404) {
                return FilterList::none();
            }

            throw $exception;
        }
    }

    /**
     * The tree's rows alone, by slug.
     *
     * @return array<string, array{name:string, mapped_to:?string, mapped_term_id:?int, parent:?string}> Slug => row, parents first.
     *
     * @throws BackendException When the connection is not configured, the request fails or the answer has no categories.
     */
    public function fetchCategoryTree(): array {

        return $this->fetchCategories()->rows;
    }

    /**
     * Tell the backend which categories this store has.
     *
     * @param array<string,mixed> $payload The store's categories, as StoreCategorySet builds them.
     *
     * @return array<string,mixed> `{ok, reported_at, category_mapping_version}`.
     *
     * @throws BackendException When the connection is not configured or the request fails.
     */
    public function reportStoreCategories(array $payload): array {

        $this->assertConfigured(self::NOT_CONFIGURED);

        $url = $this->url->build('/store-categories');

        return $this->decoder->decode($this->request->put($url, $payload, self::STORE_CATEGORIES_TIMEOUT_SECONDS), $url);
    }

    /**
     * Asks the backend to open the image lock's sealed key, answering its status and body as they came.
     *
     * @param string $keyId The key pair it was sealed to.
     * @param string $sealed The sealed box, base64.
     *
     * @return array{status:int,body:string} The HTTP status, 0 when there was no answer, and the body.
     */
    public function unsealImageLock(string $keyId, string $sealed): array {

        if (!$this->settings->canCallBackend()) {
            return ['status' => 0, 'body' => ''];
        }

        $response = $this->request->post($this->url->build('/image-lock/unseal'), ['key_id' => $keyId, 'sealed' => $sealed], self::UNSEAL_TIMEOUT_SECONDS);

        if (is_wp_error($response)) {
            return ['status' => 0, 'body' => ''];
        }

        return ['status' => (int) wp_remote_retrieve_response_code($response), 'body' => (string) wp_remote_retrieve_body($response)];
    }

    /**
     * The products of one `/catalog` query.
     *
     * @param array<string,string|int> $query The query parameters.
     *
     * @return list<array<string,mixed>> Raw product payloads.
     *
     * @throws BackendException When the request fails or the answer has no products.
     */
    private function catalogProducts(array $query): array {

        $decoded = $this->get('/catalog', $query);

        if (!isset($decoded['products']) || !is_array($decoded['products'])) {
            throw BackendException::permanent('Catalog response has no "products" array.');
        }

        return $this->arrayRows($decoded['products']);
    }

    /**
     * GET a licence path and decode the answer.
     *
     * @param string $path The path under the licence, with its leading slash.
     * @param array<string,string|int> $query Query parameters, in the order they are sent.
     *
     * @return array<string,mixed> The decoded JSON object.
     *
     * @throws BackendException When the request fails.
     */
    private function get(string $path, array $query = []): array {

        $url = $this->url->build($path, $query);

        return $this->decoder->decode($this->request->get($url, self::READ_TIMEOUT_SECONDS), $url);
    }

    /**
     * Refuses to call a backend the store has no URL, licence id or token for.
     *
     * @param string $message What the exception says.
     *
     * @return void
     *
     * @throws BackendException Permanent, when the connection is not configured.
     */
    private function assertConfigured(string $message): void {

        if ($this->settings->canCallBackend()) {
            return;
        }

        throw BackendException::permanent($message);
    }

    /**
     * The positive ids, each once, in first-seen order.
     *
     * @param list<int> $ids The ids as given.
     *
     * @return list<int> The ids to request.
     */
    private function positiveUnique(array $ids): array {

        return array_values(array_unique(array_filter($ids, static function (int $id): bool {

            return $id > 0;
        })));
    }

    /**
     * The rows of a list that are arrays.
     *
     * @param array<array-key,mixed> $rows The list as decoded.
     *
     * @return list<array<string,mixed>> The array rows, in order.
     */
    private function arrayRows(array $rows): array {

        $kept = [];

        foreach ($rows as $row) {
            if (is_array($row)) {
                $kept[] = $row;
            }
        }

        return $kept;
    }
}
