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

namespace Fflmonkey\Feed\Connect;

/**
 * What a claimed activation code answers: the licence key, the API token, the webhook secret and the licence.
 */
final class ClaimedCredentials {

    /**
     * @readonly
     *
     * @var string
     */
    private $licenseKey;

    /**
     * @readonly
     *
     * @var string
     */
    private $apiToken;

    /**
     * @readonly
     *
     * @var string
     */
    private $webhookSecret;

    /**
     * @readonly
     *
     * @var string
     */
    private $licenseId;

    /**
     * @readonly
     *
     * @var array<string, mixed>
     */
    private $license;

    /**
     * Holds the credentials as the backend sent them.
     *
     * @param string $licenseKey The licence key, as sent.
     * @param string $apiToken The Sanctum bearer token for `/api/v1`.
     * @param string $webhookSecret The secret that signs deliveries.
     * @param string $licenseId The licence's id.
     * @param array<string, mixed> $license The licence as the backend describes it.
     */
    private function __construct(string $licenseKey, string $apiToken, string $webhookSecret, string $licenseId, array $license) {

        $this->licenseKey    = $licenseKey;
        $this->apiToken      = $apiToken;
        $this->webhookSecret = $webhookSecret;
        $this->licenseId     = $licenseId;
        $this->license       = $license;
    }

    /**
     * Reads a claim answer, refusing one that lacks any credential or the licence id.
     *
     * @param array<string, mixed> $body The decoded `/plugin/claim` answer.
     *
     * @return self|null The credentials, or null when the answer is incomplete.
     */
    public static function fromBody(array $body): ?self {

        foreach (['license_key', 'api_token', 'webhook_secret'] as $required) {
            if (!isset($body[$required]) || !is_string($body[$required]) || $body[$required] === '') {
                return null;
            }
        }

        $license   = is_array($body['license'] ?? null) ? $body['license'] : [];
        $licenseId = isset($license['id']) && is_string($license['id']) ? $license['id'] : '';

        if ($licenseId === '') {
            return null;
        }

        return new self($body['license_key'], $body['api_token'], $body['webhook_secret'], $licenseId, $license);
    }

    /**
     * The licence key, as the backend sent it.
     *
     * @return string The key.
     */
    public function licenseKey(): string {

        return $this->licenseKey;
    }

    /**
     * The Sanctum bearer token for `/api/v1`.
     *
     * @return string The token.
     */
    public function apiToken(): string {

        return $this->apiToken;
    }

    /**
     * The secret that signs deliveries to this store.
     *
     * @return string The secret.
     */
    public function webhookSecret(): string {

        return $this->webhookSecret;
    }

    /**
     * The licence's id.
     *
     * @return string The id.
     */
    public function licenseId(): string {

        return $this->licenseId;
    }

    /**
     * The licence as the backend describes it.
     *
     * @return array<string, mixed> Its id, name, domain, product, platform and status, among others.
     */
    public function license(): array {

        return $this->license;
    }
}
