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

namespace Fflmonkey\Feed\Admin\Setup;

/**
 * The line icons the setup screens draw inline (Lucide shapes, ISC licence).
 */
final class SetupIcons {

    /** Each icon's shapes: an element name and its attributes. */
    private const SHAPES = [
        'lock' => [
            ['rect', ['width' => '18', 'height' => '11', 'x' => '3', 'y' => '11', 'rx' => '2', 'ry' => '2']],
            ['path', ['d' => 'M7 11V7a5 5 0 0 1 10 0v4']],
        ],
        'arrow' => [
            ['path', ['d' => 'M5 12h14']],
            ['path', ['d' => 'm12 5 7 7-7 7']],
        ],
        'log-out' => [
            ['path', ['d' => 'm16 17 5-5-5-5']],
            ['path', ['d' => 'M21 12H9']],
            ['path', ['d' => 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4']],
        ],
        'external-link' => [
            ['path', ['d' => 'M15 3h6v6']],
            ['path', ['d' => 'M10 14 21 3']],
            ['path', ['d' => 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6']],
        ],
        'shield' => [
            ['path', ['d' => 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z']],
            ['path', ['d' => 'm9 12 2 2 4-4']],
        ],
    ];

    /**
     * Prints an icon as an inline SVG that inherits the text colour.
     *
     * @param string $name The icon, a key of the shapes.
     * @param string $class The SVG's class.
     *
     * @return void
     */
    public static function render(string $name, string $class): void {

        if (!isset(self::SHAPES[$name])) {
            return;
        }
        ?><svg class="<?php echo esc_attr($class); ?>" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><?php

        foreach (self::SHAPES[$name] as $shape) {
            self::shape($shape[0], $shape[1]);
        }
        ?></svg><?php
    }

    /**
     * Prints one shape of an icon.
     *
     * @param string $element The SVG element's name.
     * @param array<string,string> $attributes Its attributes, by name.
     *
     * @return void
     */
    private static function shape(string $element, array $attributes): void {

        ?><<?php echo esc_attr($element); ?><?php foreach ($attributes as $name => $value) : ?> <?php echo esc_attr($name); ?>="<?php echo esc_attr($value); ?>"<?php endforeach; ?>/><?php
    }
}
