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

namespace Fflmonkey\Feed\Reports;

use DateTime;
use DateTimeZone;
use DateTimeImmutable;
use InvalidArgumentException;

/**
 * The days a sales report covers, in the site's time zone.
 */
final class ReportPeriod {

    /**
     * @readonly
     *
     * @var string
     */
    private $label;

    /**
     * @readonly
     *
     * @var DateTimeImmutable
     */
    private $start;

    /**
     * @readonly
     *
     * @var DateTimeImmutable
     */
    private $end;

    /**
     * @readonly
     *
     * @var int
     */
    private $daysInMonth;

    /**
     * @readonly
     *
     * @var int
     */
    private $daysCounted;

    /**
     * @readonly
     *
     * @var bool
     */
    private $isRunning;

    /**
     * @readonly
     *
     * @var DateTimeZone
     */
    private $timezone;

    /**
     * Holds a period already worked out by one of the named constructors.
     *
     * @param string $label The month as 2026-10, or last-7 for a span of days.
     * @param DateTimeImmutable $start Midnight on the first day.
     * @param DateTimeImmutable $end The last second of the last day counted.
     * @param int $daysInMonth How many days the month has.
     * @param int $daysCounted How many days are counted, up to today in a running month.
     * @param bool $isRunning Whether the period runs to today.
     * @param DateTimeZone $timezone The site's time zone.
     */
    private function __construct(
        string $label,
        DateTimeImmutable $start,
        DateTimeImmutable $end,
        int $daysInMonth,
        int $daysCounted,
        bool $isRunning,
        DateTimeZone $timezone
    ) {

        $this->label       = $label;
        $this->start       = $start;
        $this->end         = $end;
        $this->daysInMonth = $daysInMonth;
        $this->daysCounted = $daysCounted;
        $this->isRunning   = $isRunning;
        $this->timezone    = $timezone;
    }

    /**
     * Works out a calendar month, up to today when it is the current one.
     *
     * @param string $month The month, as 2026-10.
     * @param DateTimeImmutable $now The current time in the site's time zone.
     * @param DateTimeZone $timezone The site's time zone.
     *
     * @return self The month.
     *
     * @throws InvalidArgumentException When the month is malformed or has not started.
     */
    public static function month(string $month, DateTimeImmutable $now, DateTimeZone $timezone): self {

        if (preg_match('/^(\d{4})-(\d{2})$/', $month, $monthParts) !== 1) {
            throw new InvalidArgumentException('Month must look like 2026-10.');
        }

        $year        = (int) $monthParts[1];
        $monthNumber = (int) $monthParts[2];

        if ($monthNumber < 1 || $monthNumber > 12) {
            throw new InvalidArgumentException('Month must look like 2026-10.');
        }

        $start = new DateTimeImmutable($month . '-01 00:00:00', $timezone);

        if ($start > $now) {
            throw new InvalidArgumentException('That month has not started yet.');
        }

        $daysInMonth = (int) $start->format('t');
        $isRunning   = $start->format('Y-m') === $now->format('Y-m');
        $daysCounted = $isRunning ? (int) $now->format('j') : $daysInMonth;
        $end         = $start->setDate($year, $monthNumber, $daysCounted)->setTime(23, 59, 59);

        return new self($month, $start, $end, $daysInMonth, $daysCounted, $isRunning, $timezone);
    }

    /**
     * Works out the last few days up to today.
     *
     * @param int $days How many days.
     * @param DateTimeImmutable $now The current time in the site's time zone.
     * @param DateTimeZone $timezone The site's time zone.
     *
     * @return self The span of days.
     */
    public static function lastDays(int $days, DateTimeImmutable $now, DateTimeZone $timezone): self {

        $start = $now->setTime(0, 0)->modify('-' . ($days - 1) . ' days');

        return new self('last-' . $days, $start, $now->setTime(23, 59, 59), $days, $days, true, $timezone);
    }

    /**
     * Finds which day of the period an order was created on.
     *
     * @param DateTime|null $createdAt When the order was created.
     *
     * @return int|null The day's position from 0, or null when the order falls outside the period.
     */
    public function dayIndexOf(?DateTime $createdAt): ?int {

        if ($createdAt === null) {
            return null;
        }

        $localDay = new DateTimeImmutable($createdAt->setTimezone($this->timezone)->format('Y-m-d'), $this->timezone);
        $dayIndex = (int) $this->start->setTime(0, 0)->diff($localDay)->format('%r%a');

        if ($dayIndex < 0 || $dayIndex >= $this->daysCounted) {
            return null;
        }

        return $dayIndex;
    }

    /**
     * Names the month before this period.
     *
     * @return string The month, as 2026-09.
     */
    public function previousMonth(): string {

        return $this->start->modify('-1 month')->format('Y-m');
    }

    /**
     * Returns the period's label.
     *
     * @return string The month as 2026-10, or last-7 for a span of days.
     */
    public function label(): string {

        return $this->label;
    }

    /**
     * Returns the first moment of the period.
     *
     * @return DateTimeImmutable Midnight on the first day.
     */
    public function start(): DateTimeImmutable {

        return $this->start;
    }

    /**
     * Returns the last moment counted.
     *
     * @return DateTimeImmutable The last second of the last day counted.
     */
    public function end(): DateTimeImmutable {

        return $this->end;
    }

    /**
     * Returns how many days the month has.
     *
     * @return int The days in the month, or the span's length.
     */
    public function daysInMonth(): int {

        return $this->daysInMonth;
    }

    /**
     * Returns how many days are counted.
     *
     * @return int The days up to today in a running month, otherwise every day.
     */
    public function daysCounted(): int {

        return $this->daysCounted;
    }

    /**
     * Tells whether the period runs to today.
     *
     * @return bool True for the current month and for a span of recent days.
     */
    public function isRunning(): bool {

        return $this->isRunning;
    }
}
