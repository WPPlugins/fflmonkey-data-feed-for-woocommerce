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

namespace Fflmonkey\Feed\Health;

/**
 * One log line made safe to share: no secret, credential, contact detail, address, order number or server path. Pure.
 */
final class LineScrubber {

    /** The longest line kept, in characters. */
    public const MAX_LENGTH = 300;

    /** What a line becomes when a pattern cannot be applied to it. */
    public const UNREADABLE = '[unreadable]';

    /** The shortest value treated as one of the plugin's secrets. */
    private const MIN_SECRET_LENGTH = 8;

    /** The most passes a line takes to settle; a cut can expose a pattern the longer line hid. */
    private const MAX_PASSES = 4;

    /**
     * @readonly
     *
     * @var list<string>
     */
    private $secrets;

    /**
     * @readonly
     *
     * @var array<string,string>
     */
    private $directories;

    /**
     * Takes the values to hide and the directories to name.
     *
     * @param list<string> $secrets The plugin's own secrets; a value shorter than 8 characters is ignored.
     * @param array<string,string> $directories Each directory and the label it becomes, such as `{plugin}/`.
     */
    public function __construct(array $secrets, array $directories) {

        $this->secrets     = self::longestFirst(array_filter($secrets, [self::class, 'isSecret']));
        $this->directories = self::directoryLabels($directories);
    }

    /**
     * The line, scrubbed and cut to 300 characters. Scrubbing it again changes nothing.
     *
     * @param string $line The line as written.
     *
     * @return string The line as it may be shared.
     */
    public function scrub(string $line): string {

        $text = $this->pass($line);

        for ($round = 1; $round < self::MAX_PASSES; $round++) {
            $again = $this->pass($text);

            if ($again === $text) {
                return $text;
            }

            $text = $again;
        }

        return $text;
    }

    /**
     * A text cut to a number of characters, never inside one.
     *
     * @param string $text Valid UTF-8.
     * @param int $length The most characters kept.
     *
     * @return string The text, or its first characters.
     */
    public static function cut(string $text, int $length): string {

        if (preg_match('/^.{0,' . $length . '}/us', $text, $matches) !== 1) {
            return '';
        }

        return rtrim($matches[0]);
    }

    /**
     * One pass of every rule, then the cut.
     *
     * @param string $line The line.
     *
     * @return string The line after one pass.
     */
    private function pass(string $line): string {

        $text = TextRules::plainText(TextRules::validUtf8(TextRules::bounded($line)));

        if ($text === null) {
            return self::UNREADABLE;
        }

        $text = TextRules::withoutAddressParts(str_ireplace($this->secrets, '[secret]', $text));
        $text = $text === null ? null : TextRules::withoutPersonalData(strtr($text, $this->directories));

        if ($text === null) {
            return self::UNREADABLE;
        }

        return self::cut(trim((string) preg_replace('/ {2,}/', ' ', $text)), self::MAX_LENGTH);
    }

    /**
     * Whether a value is long enough to be treated as a secret.
     *
     * @param mixed $value The value.
     *
     * @return bool True for a string of 8 characters or more.
     */
    private static function isSecret($value): bool {

        return is_string($value) && strlen(trim($value)) >= self::MIN_SECRET_LENGTH;
    }

    /**
     * Values sorted longest first, so a value holding another is replaced whole.
     *
     * @param array<int,string> $values The values.
     *
     * @return list<string> The trimmed values, longest first.
     */
    private static function longestFirst(array $values): array {

        $values = array_values(array_unique(array_map('trim', $values)));

        usort($values, static function (string $left, string $right): int {

            return strlen($right) <=> strlen($left) ?: strcmp($left, $right);
        });

        return $values;
    }

    /**
     * Each directory, with a trailing slash and in both slash styles, and its label, longest first.
     *
     * @param array<string,string> $directories Each directory and its label.
     *
     * @return array<string,string> The replacements `strtr()` applies.
     */
    private static function directoryLabels(array $directories): array {

        $labels = [];

        foreach ($directories as $directory => $label) {
            $directory = rtrim(str_replace('\\', '/', (string) $directory), '/') . '/';

            if (strlen($directory) < 3) {
                continue;
            }

            $labels[$directory]                         = (string) $label;
            $labels[str_replace('/', '\\', $directory)] = (string) $label;
        }

        return $labels;
    }
}
