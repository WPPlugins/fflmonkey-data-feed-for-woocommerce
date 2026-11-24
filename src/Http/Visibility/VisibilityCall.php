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

namespace Fflmonkey\Feed\Http\Visibility;

/**
 * What a catalog visibility call asks: hide while the licence is suspended or canceled, restore once it is active, for one licence. Pure.
 */
final class VisibilityCall {

    public const HIDE    = 'hide';
    public const RESTORE = 'restore';

    /** The licence statuses each action may carry. */
    private const STATUSES = [
        self::HIDE    => ['suspended', 'canceled'],
        self::RESTORE => ['active'],
    ];

    /**
     * @readonly
     *
     * @var string
     */
    public $action;

    /**
     * @readonly
     *
     * @var string
     */
    public $licenseId;

    /**
     * @readonly
     *
     * @var string
     */
    public $licenseStatus;

    /**
     * Holds a call that agrees with itself.
     *
     * @param string $action `hide` or `restore`.
     * @param string $licenseId The licence the call is about.
     * @param string $licenseStatus `suspended` or `canceled` for a hide, `active` for a restore.
     */
    private function __construct(string $action, string $licenseId, string $licenseStatus) {

        $this->action        = $action;
        $this->licenseId     = $licenseId;
        $this->licenseStatus = $licenseStatus;
    }

    /**
     * The call a body carries.
     *
     * @param string $rawBody The body exactly as received.
     *
     * @return self|null The call, or null when the body is not `{action, license_id, license_status}` with a status its action allows.
     */
    public static function fromBody(string $rawBody): ?self {

        $body = json_decode($rawBody, true);

        if (!is_array($body)) {
            return null;
        }

        $action        = $body['action'] ?? null;
        $licenseId     = $body['license_id'] ?? null;
        $licenseStatus = $body['license_status'] ?? null;

        if (!is_string($action) || !is_string($licenseId) || $licenseId === '' || !is_string($licenseStatus)) {
            return null;
        }

        if (!in_array($licenseStatus, self::STATUSES[$action] ?? [], true)) {
            return null;
        }

        return new self($action, $licenseId, $licenseStatus);
    }

    /**
     * Whether the call is about this store's licence.
     *
     * @param string $licenseId The licence the store holds.
     *
     * @return bool True when they are the same, whatever the case.
     */
    public function isFor(string $licenseId): bool {

        return $licenseId !== '' && strtolower($licenseId) === strtolower($this->licenseId);
    }

    /**
     * Whether the call hides.
     *
     * @return bool True for a hide, false for a restore.
     */
    public function isHide(): bool {

        return $this->action === self::HIDE;
    }
}
