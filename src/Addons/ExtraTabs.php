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

namespace Fflmonkey\Feed\Addons;

/**
 * The tabs add-ons give the screens, narrowed to the shape of portal-sdk's `PortalExtraTab`.
 */
final class ExtraTabs {

    /** A route id, as `ffl_tab` carries it. */
    private const ROUTE_PATTERN = '/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/D';

    /** A custom element's tag: lower case, a letter first, a hyphen in it. */
    private const ELEMENT_PATTERN = '/^[a-z][a-z0-9._]*-[a-z0-9._-]*$/D';

    /** Control characters, which no label carries. */
    private const CONTROL_PATTERN = '/[\x00-\x1F\x7F]/';

    private const MAX_LENGTH = 64;

    private const MAX_TABS = 8;

    /**
     * The tabs an add-on answered: each whole and well formed, the first of each id, at most eight, in the order given.
     *
     * @param mixed $reported What the filter answered.
     *
     * @return list<array{id: string, label: string, element: string, after?: string}> The tabs.
     */
    public static function narrow($reported): array {

        if (!is_array($reported)) {
            return [];
        }

        $tabs = [];

        foreach ($reported as $candidate) {
            $tab = self::tab($candidate);

            if ($tab === null || isset($tabs[$tab['id']])) {
                continue;
            }

            $tabs[$tab['id']] = $tab;

            if (count($tabs) === self::MAX_TABS) {
                break;
            }
        }

        return array_values($tabs);
    }

    /**
     * One tab, its `after` left out when it is not a route id.
     *
     * @param mixed $candidate One entry of the filter's answer.
     *
     * @return array{id: string, label: string, element: string, after?: string}|null The tab, or null when its id, label or element is missing or malformed.
     */
    private static function tab($candidate): ?array {

        if (!is_array($candidate)) {
            return null;
        }

        $id      = self::matching($candidate['id'] ?? null, self::ROUTE_PATTERN);
        $element = self::matching($candidate['element'] ?? null, self::ELEMENT_PATTERN);
        $label   = self::label($candidate['label'] ?? null);

        if ($id === null || $element === null || $label === null) {
            return null;
        }

        $tab   = ['id' => $id, 'label' => $label, 'element' => $element];
        $after = self::matching($candidate['after'] ?? null, self::ROUTE_PATTERN);

        if ($after !== null) {
            $tab['after'] = $after;
        }

        return $tab;
    }

    /**
     * A string of at most 64 bytes that matches a pattern.
     *
     * @param mixed $value The value.
     * @param string $pattern The pattern it must match.
     *
     * @return string|null The value, or null.
     */
    private static function matching($value, string $pattern): ?string {

        if (!is_string($value) || strlen($value) > self::MAX_LENGTH || preg_match($pattern, $value) !== 1) {
            return null;
        }

        return $value;
    }

    /**
     * A label: trimmed, not empty, at most 64 bytes, with no control character.
     *
     * @param mixed $value The value.
     *
     * @return string|null The label, or null.
     */
    private static function label($value): ?string {

        if (!is_string($value)) {
            return null;
        }

        $label = trim($value);

        if ($label === '' || strlen($label) > self::MAX_LENGTH || preg_match(self::CONTROL_PATTERN, $label) === 1) {
            return null;
        }

        return $label;
    }
}
