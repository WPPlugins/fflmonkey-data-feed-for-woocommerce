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

namespace Fflmonkey\Feed\Admin\ProductBoxes;

use Fflmonkey\Feed\Support\PluginLog;

/**
 * The last log lines mentioning a product, from the newest two files of the plugin's log source.
 */
final class RecentLogLines {

    public const MAX_LINES = 10;

    /** The most of one file a render reads: only its tail, when it is larger. */
    private const MAX_BYTES_PER_FILE = 2 * 1024 * 1024;

    /**
     * Reads the last matching lines, chronologically.
     *
     * @param string $canonicalId The product's canonical id.
     *
     * @return list<string> At most MAX_LINES lines, oldest first.
     */
    public function forProduct(string $canonicalId): array {

        if ($canonicalId === '' || !defined('WC_LOG_DIR')) {
            return [];
        }

        $files = $this->newestFiles();

        if ($files === []) {
            return [];
        }

        // \b keeps id 8821 from matching a line about 128821.
        $pattern = '/\b' . preg_quote($canonicalId, '/') . '\b/';
        $matches = [];

        foreach ($files as $file) {
            foreach ($this->matchingLines($file, $pattern) as $line) {
                $matches[] = $line;
            }
        }

        return array_slice($matches, -self::MAX_LINES);
    }

    /**
     * The newest two log files for the plugin's source, oldest of the pair first.
     *
     * @return list<string> Paths.
     */
    private function newestFiles(): array {

        // Both of WooCommerce's file handlers name files `{source}-{Y-m-d}-{hash}.log`.
        $files = glob(trailingslashit(WC_LOG_DIR) . PluginLog::SOURCE . '-*.log');

        if (!is_array($files) || $files === []) {
            return [];
        }

        usort($files, static function (string $first, string $second): int {

            $byTime = (int) @filemtime($second) <=> (int) @filemtime($first);

            return $byTime !== 0 ? $byTime : strcmp($second, $first);
        });

        return array_reverse(array_slice($files, 0, 2));
    }

    /**
     * The last matching lines of one file, reading only its tail when it is large.
     *
     * @param string $file The log file's path.
     * @param string $pattern The regular expression a line must match.
     *
     * @return list<string> At most MAX_LINES lines.
     */
    private function matchingLines(string $file, string $pattern): array {

        // fopen rather than WP_Filesystem, which has no streaming read; the path is the logger's own.
        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen, WordPress.PHP.NoSilencedErrors.Discouraged
        $handle = @fopen($file, 'rb');

        if ($handle === false) {
            return [];
        }

        try {
            $this->seekToTail($handle, $file);

            return $this->readMatches($handle, $pattern);
        } finally {
            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
            fclose($handle);
        }
    }

    /**
     * Skips to the last MAX_BYTES_PER_FILE of a large file, dropping the partial line the seek lands in.
     *
     * @param resource $handle The open file.
     * @param string $file Its path.
     *
     * @return void
     */
    private function seekToTail($handle, string $file): void {

        $size = @filesize($file);

        if (is_int($size) && $size > self::MAX_BYTES_PER_FILE) {
            fseek($handle, -self::MAX_BYTES_PER_FILE, SEEK_END);
            fgets($handle);
        }
    }

    /**
     * Reads the lines matching the pattern, keeping the last MAX_LINES.
     *
     * @param resource $handle The open file.
     * @param string $pattern The regular expression a line must match.
     *
     * @return list<string> The lines, trailing whitespace removed.
     */
    private function readMatches($handle, string $pattern): array {

        $found = [];

        while (($line = fgets($handle)) !== false) {
            if (preg_match($pattern, $line) !== 1) {
                continue;
            }

            $found[] = rtrim($line);

            if (count($found) > self::MAX_LINES) {
                array_shift($found);
            }
        }

        return $found;
    }
}
