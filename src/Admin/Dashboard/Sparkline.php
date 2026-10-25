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

namespace Fflmonkey\Feed\Admin\Dashboard;

/**
 * The paths of the widget's sparkline: the line through the values, and the area under it.
 */
final class Sparkline {

    public const WIDTH  = 300;
    public const HEIGHT = 34;

    private const PADDING = 4;

    /**
     * Plots the values across the box.
     *
     * @param list<int> $values The values, oldest first.
     *
     * @return array{line: string, area: string} The line path and the closed area path.
     */
    public static function paths(array $values): array {

        $line = 'M' . implode('L', self::points($values));

        return [
            'line' => $line,
            'area' => sprintf('%sL%.1f,%dL%.1f,%dZ', $line, self::WIDTH - self::PADDING, self::HEIGHT, self::PADDING, self::HEIGHT),
        ];
    }

    /**
     * One point per value, scaled to the box.
     *
     * @param list<int> $values The values.
     *
     * @return list<string> Points as `x,y`.
     */
    private static function points(array $values): array {

        $count   = count($values);
        $highest = max(1, ...$values);
        $lowest  = min(...$values);
        $points  = [];

        foreach ($values as $index => $value) {
            $x        = self::PADDING + ($count > 1 ? $index * (self::WIDTH - 2 * self::PADDING) / ($count - 1) : 0);
            $y        = self::PADDING + (self::HEIGHT - 2 * self::PADDING) * (1 - ($value - $lowest) / max(1, $highest - $lowest));
            $points[] = sprintf('%.1f,%.1f', $x, $y);
        }

        return $points;
    }
}
