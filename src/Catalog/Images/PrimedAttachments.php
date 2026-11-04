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

namespace Fflmonkey\Feed\Catalog\Images;

/**
 * What one batch of catalog rows already knows about its photographs: which attachment holds each, asked once for the whole batch.
 */
final class PrimedAttachments {

    /**
     * Attachment ids by content sha; null for a sha asked about and not found.
     *
     * @var array<string,int|null>
     */
    private $bySha;

    /**
     * Attachment ids by URL; null for a URL asked about and not found.
     *
     * @var array<string,int|null>
     */
    private $byUrl;

    /**
     * Takes the answers.
     *
     * @param list<string> $shas The content shas that were asked about.
     * @param list<string> $urls The URLs that were asked about.
     * @param array<string,int> $foundBySha The attachment found per sha.
     * @param array<string,int> $foundByUrl The attachment found per URL.
     */
    public function __construct(array $shas, array $urls, array $foundBySha, array $foundByUrl) {

        $this->bySha = self::answers($shas, $foundBySha);
        $this->byUrl = self::answers($urls, $foundByUrl);
    }

    /**
     * The content shas and URLs a batch of catalog rows names, each once.
     *
     * @param list<array<string,mixed>> $payloads The catalog rows.
     *
     * @return array{shas:list<string>,urls:list<string>} The keys to ask about.
     */
    public static function keysIn(array $payloads): array {

        $shas = [];
        $urls = [];

        foreach ($payloads as $payload) {
            $images = $payload['images'] ?? null;

            foreach (is_array($images) ? $images : [] as $image) {
                $url = is_array($image) ? ($image['url'] ?? null) : null;
                $sha = is_array($image) ? ($image['content_sha'] ?? null) : null;

                if (is_string($url) && $url !== '') {
                    $urls[$url] = true;
                }

                if (is_string($sha) && $sha !== '') {
                    $shas[$sha] = true;
                }
            }
        }

        return ['shas' => array_map('strval', array_keys($shas)), 'urls' => array_map('strval', array_keys($urls))];
    }

    /**
     * Whether the batch can answer for this photograph without asking the database again.
     *
     * @param string|null $contentSha The photograph's content sha, when it has one.
     * @param string $url The photograph's URL.
     *
     * @return bool True when its URL was asked about, and its sha too when it has one.
     */
    public function canAnswer(?string $contentSha, string $url): bool {

        $hasSha = $contentSha !== null && $contentSha !== '';

        return array_key_exists($url, $this->byUrl) && (!$hasSha || array_key_exists($contentSha, $this->bySha));
    }

    /**
     * The attachment holding this photograph: by content sha first, by URL second.
     *
     * @param string|null $contentSha The photograph's content sha, when it has one.
     * @param string $url The photograph's URL.
     *
     * @return int|null The attachment id, or null when the store has none for it.
     */
    public function attachmentFor(?string $contentSha, string $url): ?int {

        return $this->bySha[(string) $contentSha] ?? $this->byUrl[$url] ?? null;
    }

    /**
     * Records an attachment the batch has just created, so a later product sharing the photograph finds it.
     *
     * @param string|null $contentSha The photograph's content sha, when it has one.
     * @param string $url The photograph's URL.
     * @param int $attachmentId The new attachment.
     *
     * @return void
     */
    public function remember(?string $contentSha, string $url, int $attachmentId): void {

        $this->byUrl[$url] = $attachmentId;

        if ($contentSha !== null && $contentSha !== '') {
            $this->bySha[$contentSha] = $attachmentId;
        }
    }

    /**
     * One answer per key asked about.
     *
     * @param list<string> $keys The keys asked about.
     * @param array<string,int> $found The attachment found per key.
     *
     * @return array<string,int|null> Every key, null where nothing was found.
     */
    private static function answers(array $keys, array $found): array {

        $answers = [];

        foreach ($keys as $key) {
            $answers[$key] = $found[$key] ?? null;
        }

        return $answers;
    }
}
