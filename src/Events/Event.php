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

namespace Fflmonkey\Feed\Events;

// Exception messages here go to the log, never to a browser, so they are not escaped.
// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped
// phpcs:disable WordPress.PHP.DevelopmentFunctions.error_log_var_export

use Fflmonkey\Feed\Support\Cursor;

/**
 * One event of a webhook delivery, parsed and validated.
 */
final class Event {

    /**
     * @readonly
     *
     * @var string
     */
    public $eventId;

    /**
     * @readonly
     *
     * @var string
     */
    public $eventType;

    /**
     * @readonly
     *
     * @var int
     */
    public $eventVersion;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $licenseId;

    /**
     * @readonly
     *
     * @var string
     */
    public $aggregateType;

    /**
     * @readonly
     *
     * @var string
     */
    public $aggregateId;

    /**
     * The canonical outbox cursor.
     *
     * @readonly
     *
     * @var string
     */
    public $cursor;

    /**
     * @readonly
     *
     * @var string|null
     */
    public $occurredAt;

    /**
     * @var array<string, mixed>
     *
     * @readonly
     */
    public $payload;

    /**
     * @var array<string, mixed>
     *
     * @readonly
     */
    public $metadata;

    /**
     * @param string $eventId The event's id.
     * @param string $eventType The event type, "{aggregate}.{verb}".
     * @param int $eventVersion The payload version.
     * @param string|null $licenseId The licence the event is for, or null for a catalog-wide event.
     * @param string $aggregateType The aggregate type.
     * @param string $aggregateId The aggregate id.
     * @param string $cursor The canonical outbox cursor.
     * @param string|null $occurredAt When the event occurred, as sent.
     * @param array<string,mixed> $payload The payload.
     * @param array<string,mixed> $metadata The metadata.
     */
    private function __construct(
        string $eventId,
        string $eventType,
        int $eventVersion,
        ?string $licenseId,
        string $aggregateType,
        string $aggregateId,
        string $cursor,
        ?string $occurredAt,
        array $payload,
        array $metadata
    ) {

        $this->eventId       = $eventId;
        $this->eventType     = $eventType;
        $this->eventVersion  = $eventVersion;
        $this->licenseId     = $licenseId;
        $this->aggregateType = $aggregateType;
        $this->aggregateId   = $aggregateId;
        $this->cursor        = $cursor;
        $this->occurredAt    = $occurredAt;
        $this->payload       = $payload;
        $this->metadata      = $metadata;
    }

    /**
     * The event in a decoded delivery entry.
     *
     * @param array<string,mixed> $raw One entry of the delivery's `events` list.
     *
     * @return self The parsed event.
     *
     * @throws MalformedEventException When the id or type is missing, the id is over 64 characters, or the cursor is unusable.
     */
    public static function fromArray(array $raw): self {

        $eventId = self::requireNonEmptyString($raw, 'event_id');

        if (strlen($eventId) > 64) {
            throw new MalformedEventException('event_id exceeds 64 characters.');
        }

        $cursor = $raw['cursor'] ?? null;

        if (!Cursor::isValid($cursor)) {
            throw new MalformedEventException(sprintf(
                'Event %s has an unusable cursor: %s. Supersession cannot be evaluated without one.',
                $eventId,
                var_export($cursor, true)
            ));
        }

        return new self(
            $eventId,
            self::requireNonEmptyString($raw, 'event_type'),
            is_int($raw['event_version'] ?? null) ? $raw['event_version'] : 1,
            self::optionalString($raw, 'license_id'),
            self::optionalString($raw, 'aggregate_type') ?? '',
            self::scalarAsString($raw['aggregate_id'] ?? null) ?? '',
            Cursor::canonical($cursor),
            self::optionalString($raw, 'occurred_at'),
            is_array($raw['payload'] ?? null) ? $raw['payload'] : [],
            is_array($raw['metadata'] ?? null) ? $raw['metadata'] : []
        );
    }

    /**
     * The product this event moves: `payload.product_id`, else the aggregate id of a product aggregate.
     *
     * @return int|null The positive canonical id, or null when the event names no product.
     */
    public function productId(): ?int {

        $candidates = [$this->payload['product_id'] ?? null];

        if ($this->aggregateType === 'product') {
            $candidates[] = $this->aggregateId;
        }

        foreach ($candidates as $candidate) {
            if (is_int($candidate) && $candidate > 0) {
                return $candidate;
            }

            if (is_string($candidate) && preg_match('/^\d+$/', $candidate) === 1 && (int) $candidate > 0) {
                return (int) $candidate;
            }
        }

        return null;
    }

    /**
     * Whether the event type describes a canonical catalog product.
     *
     * @return bool True for `product.created` and `product.updated`.
     */
    public function isProductEvent(): bool {

        return $this->eventType === 'product.created' || $this->eventType === 'product.updated';
    }

    /**
     * A required string field.
     *
     * @param array<string,mixed> $raw The delivery entry.
     * @param string $key The field name.
     *
     * @return string The trimmed value.
     *
     * @throws MalformedEventException When the field is missing, blank or not a scalar.
     */
    private static function requireNonEmptyString(array $raw, string $key): string {

        $value = self::scalarAsString($raw[$key] ?? null);

        if ($value === null || $value === '') {
            throw new MalformedEventException(sprintf('Event is missing required field "%s".', $key));
        }

        return $value;
    }

    /**
     * An optional string field.
     *
     * @param array<string,mixed> $raw The delivery entry.
     * @param string $key The field name.
     *
     * @return string|null The trimmed value, or null when absent, blank or not a scalar.
     */
    private static function optionalString(array $raw, string $key): ?string {

        $value = self::scalarAsString($raw[$key] ?? null);

        return $value === '' ? null : $value;
    }

    /**
     * A string or int as a trimmed string; an array or object where a string belongs is malformed.
     *
     * @param mixed $value The raw value.
     *
     * @return string|null The string, or null for anything but a string or an int.
     */
    private static function scalarAsString($value): ?string {

        if (is_string($value)) {
            return trim($value);
        }

        if (is_int($value)) {
            return (string) $value;
        }

        return null;
    }
}
