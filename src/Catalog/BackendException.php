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

use RuntimeException;

/**
 * The backend could not be reached or answered with something unusable, typed by whether a retry could help.
 */
final class BackendException extends RuntimeException {

    /** @var bool */
    private $permanent = false;

    /** @var string|null */
    private $licenseState;

    /** @var bool */
    private $syncPaused = false;

    /** @var string */
    private $reference = '';

    /** @var int */
    private $status = 0;

    /**
     * A failure a retry may clear: a network error, a 5xx, a 429.
     *
     * @param string $message What happened.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return self The exception.
     */
    public static function transient(string $message, string $reference = ''): self {

        $exception            = new self($message);
        $exception->reference = $reference;

        return $exception;
    }

    /**
     * A failure every retry would repeat: a 401, 403, 404 or 422, or an unparseable body.
     *
     * @param string $message What happened.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return self The exception.
     */
    public static function permanent(string $message, string $reference = ''): self {

        $exception            = self::transient($message, $reference);
        $exception->permanent = true;

        return $exception;
    }

    /**
     * A permanent refusal because the licence is not entitled, carrying the licence state.
     *
     * @param string $state 'suspended', 'canceled' or 'pending'.
     * @param string $message What happened.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return self The exception.
     */
    public static function notEntitled(string $state, string $message, string $reference = ''): self {

        $exception               = self::permanent($message, $reference);
        $exception->licenseState = $state;

        return $exception;
    }

    /**
     * A transient refusal because the merchant switched catalog sync off: `409 {"error":"sync_paused"}`.
     *
     * @param string $message What happened.
     * @param string $reference The backend's reference for its answer, or ''.
     *
     * @return self The exception.
     */
    public static function syncPaused(string $message, string $reference = ''): self {

        $exception             = self::transient($message, $reference);
        $exception->syncPaused = true;

        return $exception;
    }

    /**
     * The reference the backend logged its answer under.
     *
     * @return string The `BE-` reference, or '' when the failure had no answer from the backend carrying one.
     */
    public function reference(): string {

        return $this->reference;
    }

    /**
     * Whether the merchant has catalog sync switched off.
     *
     * @return bool True for a `sync_paused` refusal.
     */
    public function isSyncPaused(): bool {

        return $this->syncPaused;
    }

    /**
     * Whether retrying cannot change the outcome.
     *
     * @return bool True for a permanent failure.
     */
    public function isPermanent(): bool {

        return $this->permanent;
    }

    /**
     * The licence state the backend reported.
     *
     * @return string|null The state, or null when the failure was not about entitlement.
     */
    public function licenseState(): ?string {

        return $this->licenseState;
    }

    /**
     * Records the HTTP status the backend answered with.
     *
     * @param int $status The status.
     *
     * @return self The exception.
     */
    public function withStatus(int $status): self {

        $this->status = $status;

        return $this;
    }

    /**
     * The HTTP status the backend answered with.
     *
     * @return int The status, or 0 when no answer came.
     */
    public function status(): int {

        return $this->status;
    }
}
