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
 * The patterns a line is scrubbed with, each a step of `LineScrubber`. Pure.
 */
final class TextRules {

    /** The bytes read of a longer line. */
    public const MAX_INPUT_BYTES = 16384;

    /** A valid UTF-8 sequence, matched byte by byte. */
    private const UTF8_SEQUENCE = '/[\x00-\x7F]|[\xC2-\xDF][\x80-\xBF]|\xE0[\xA0-\xBF][\x80-\xBF]|[\xE1-\xEC\xEE\xEF][\x80-\xBF]{2}|\xED[\x80-\x9F][\x80-\xBF]|\xF0[\x90-\xBF][\x80-\xBF]{2}|[\xF1-\xF3][\x80-\xBF]{3}|\xF4[\x80-\x8F][\x80-\xBF]{2}/';

    /** Patterns replaced as they stand, in order, after the secrets, the addresses and the directories. */
    private const REPLACEMENTS = [
        '/\bBearer\s+[A-Za-z0-9\-._~+\/|]+=*/i'                                                                                                               => 'Bearer [redacted]',
        '/\b(Authorization\s*:\s*)(Basic|Digest)\s+[^\s,;]+/i'                                                                                                => '$1$2 [redacted]',
        '/\bsha256=[A-Za-z0-9+\/=]+/i'                                                                                                                        => 'sha256=[redacted]',
        '/(?<![A-Za-z0-9])([A-Za-z0-9_\-]*(?:password|passwd|secret|token|api[_-]?key|license[_-]?key)[A-Za-z0-9_\-]*["\']?)(\s*[=:]\s*["\']?)[^\s,;&\'"]+/i' => '$1$2[redacted]',
        '#/(?:Users|home)/(?:[^/\s]+(?: [^/\s]+){0,3}(?=/)|[^/\s]+)#'                                                                                         => '/~',
        '#\b([A-Za-z]:\\\\Users\\\\)(?:[^\\\\\s]+(?: [^\\\\\s]+){0,3}(?=\\\\)|[^\\\\\s]+)#i'                                                                  => '$1~',
        '#(?<![\w}\].:/\\\\~-])/(?:[^\s/\\\\:\'"()\[\]<>]+/)+([^\s/\\\\:\'"()\[\]<>]+)#u'                                                                     => '$1',
        '#\b[A-Za-z]:\\\\(?:[^\s\\\\/:\'"()]+[\\\\/])+([^\s\\\\/:\'"()]+)#u'                                                                                  => '$1',
        '/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)*\.\p{L}{2,}/u'                                                                             => '[email]',
        '/(?<!\d)(?<!\d\.)(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?!\d)(?!\.\d)/'                                     => '[ip]',
    ];

    /** Patterns replaced after the addresses: telephone numbers, then order numbers. */
    private const LATE_REPLACEMENTS = [
        '/(?<![\w+])\+\d{1,3}(?:[\s.\-]?\d{2,4}){2,5}(?!\d)/'                            => '[phone]',
        '/(?<![\w+])(?:1[\s.\-]?)?(?:\(\d{3}\)\s?|\d{3}[\s.\-])\d{3}[\s.\-]\d{4}(?!\d)/' => '[phone]',
        '/\b(order)(?:[\s_\-]*(?:id|number|no\.?))?\s*[#:=]?\s*#?\d+\b/i'                => '$1 [id]',
    ];

    /**
     * The credentials, server paths, contact details, addresses, order numbers and long tokens of a text replaced.
     *
     * @param string $text The text, its URLs already trimmed and its known directories named.
     *
     * @return string|null The text, or null when a pattern failed.
     */
    public static function withoutPersonalData(string $text): ?string {

        $text = self::replaceAll(self::REPLACEMENTS, $text);
        $text = $text === null ? null : self::withoutIpv6($text);
        $text = self::replaceAll(self::LATE_REPLACEMENTS, $text);

        return $text === null ? null : self::withoutLongTokens($text);
    }

    /**
     * The first 16 KB of a line; a cut line loses its last, partial word, so a cut secret goes with it.
     *
     * @param string $line The line.
     *
     * @return string The line, or its start.
     */
    public static function bounded(string $line): string {

        if (strlen($line) <= self::MAX_INPUT_BYTES) {
            return $line;
        }

        $start = substr($line, 0, self::MAX_INPUT_BYTES);
        $space = strrpos($start, ' ');

        return $space === false ? '' : substr($start, 0, $space);
    }

    /**
     * The text with every byte that is not part of a valid UTF-8 character dropped.
     *
     * @param string $text Any bytes.
     *
     * @return string Valid UTF-8.
     */
    public static function validUtf8(string $text): string {

        if (preg_match('//u', $text) === 1) {
            return $text;
        }

        preg_match_all(self::UTF8_SEQUENCE, $text, $matches);

        return implode('', $matches[0]);
    }

    /**
     * JSON's escaped slashes as slashes, line breaks, tabs and other spaces as one space, every other control or format character dropped.
     *
     * @param string $text Valid UTF-8.
     *
     * @return string|null The text, or null when a pattern failed.
     */
    public static function plainText(string $text): ?string {

        $text = str_replace('\\/', '/', $text);
        $text = preg_replace('/[\t\r\n\p{Z}]+/u', ' ', $text);
        $text = $text === null ? null : preg_replace('/[\p{Cc}\p{Cf}]/u', '', $text);

        return $text === null ? null : preg_replace('/ {2,}/', ' ', $text);
    }

    /**
     * Every URL without its user name and password, query and fragment.
     *
     * @param string $text The text.
     *
     * @return string|null The text, or null when the pattern failed.
     */
    public static function withoutAddressParts(string $text): ?string {

        return preg_replace_callback('~\b[a-z][a-z0-9+.\-]*://[^\s<>"\'`]+~i', static function (array $match): string {

            $address = (string) preg_replace('~^([a-z][a-z0-9+.\-]*://)[^/?#]*@~i', '$1', $match[0]);

            return substr($address, 0, strcspn($address, '?#'));
        }, $text);
    }

    /**
     * IPv6 addresses as `[ip]`: two colons or more, and a hex letter, a `::` or all eight groups, so a time is left alone.
     *
     * @param string $text The text.
     *
     * @return string|null The text, or null when the pattern failed.
     */
    private static function withoutIpv6(string $text): ?string {

        return preg_replace_callback('/(?<![\w:.])(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?![\w:])/', static function (array $match): string {

            $candidate = $match[0];
            $isAddress = strpos($candidate, '::') !== false || preg_match('/[A-Fa-f]/', $candidate) === 1 || substr_count($candidate, ':') === 7;

            return $isAddress ? '[ip]' : $candidate;
        }, $text);
    }

    /**
     * Runs of 32 or more hex or base64 characters as `[redacted]`: those holding 32 hex digits in a row, or a digit, a capital and a small letter.
     *
     * @param string $text The text.
     *
     * @return string|null The text, or null when the pattern failed.
     */
    private static function withoutLongTokens(string $text): ?string {

        return preg_replace_callback('~[A-Za-z0-9+/_\-]{32,}={0,2}~', static function (array $match): string {

            $token     = $match[0];
            $isHex     = preg_match('/[A-Fa-f0-9]{32,}/', $token) === 1;
            $isEncoded = preg_match('/\d/', $token) === 1 && preg_match('/[A-Z]/', $token) === 1 && preg_match('/[a-z]/', $token) === 1;

            return $isHex || $isEncoded ? '[redacted]' : $token;
        }, $text);
    }

    /**
     * Each pattern replaced in turn.
     *
     * @param array<string,string> $replacements Each pattern and its replacement.
     * @param string|null $text The text, or null when an earlier pattern failed.
     *
     * @return string|null The text, or null when a pattern failed.
     */
    private static function replaceAll(array $replacements, ?string $text): ?string {

        foreach ($replacements as $pattern => $replacement) {
            if ($text === null) {
                return null;
            }

            $text = preg_replace($pattern, $replacement, $text);
        }

        return $text;
    }
}
