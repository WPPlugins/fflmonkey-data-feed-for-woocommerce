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

namespace Fflmonkey\Feed\Catalog\ImageLock;

/**
 * One post's lock: an attachment's or a product's stored values as a bundle, the neutral values that replace them, and the bundle read back.
 */
final class AttachmentLock {

    /** The post meta the lock replaces. */
    public const META_KEYS = [
        '_wp_attached_file',
        '_wp_attachment_metadata',
        '_fflmonkey_image_source_url',
        '_fflmonkey_image_variants',
        '_fflmonkey_image_content_sha',
    ];

    /** The product meta that keeps our photographs' addresses. */
    public const PRODUCT_META_KEYS = [
        '_fflmonkey_primary_image_url',
        '_fflmonkey_gallery_image_urls',
    ];

    /** A product's neutral values: an empty address and an empty list, as WordPress stores them. */
    public const PRODUCT_NEUTRAL = ['', 'a:0:{}'];

    /** The post meta that holds the encrypted bundle. */
    public const BUNDLE_META = '_fflmonkey_image_lock';

    /**
     * The bundle's plain text: the post's columns and meta rows exactly as stored.
     *
     * @param array{guid:string,post_name:string,post_title:string}|null $post The attachment's columns, null for a product.
     * @param list<array{meta_id:int,meta_key:string,meta_value:string}> $meta The meta rows.
     *
     * @return string The bundle, JSON.
     */
    public static function bundle(?array $post, array $meta): string {

        return (string) json_encode(['post' => $post, 'meta' => $meta]);
    }

    /**
     * The bundle read back.
     *
     * @param string|null $plain The decrypted bundle.
     *
     * @return array{post:array{guid:string,post_name:string,post_title:string}|null,meta:list<array{meta_id:int,meta_key:string,meta_value:string}>}|null The original values, or null when it is not a bundle.
     */
    public static function original(?string $plain): ?array {

        $decoded = $plain === null ? null : json_decode($plain, true);

        if (!is_array($decoded) || !array_key_exists('post', $decoded) || !is_array($decoded['meta'] ?? null)) {
            return null;
        }

        foreach (['guid', 'post_name', 'post_title'] as $column) {
            if ($decoded['post'] !== null && !is_string($decoded['post'][$column] ?? null)) {
                return null;
            }
        }

        foreach ($decoded['meta'] as $row) {
            if (!is_array($row) || !is_int($row['meta_id'] ?? null) || !is_string($row['meta_key'] ?? null) || !is_string($row['meta_value'] ?? null)) {
                return null;
            }
        }

        return $decoded;
    }

    /**
     * The neutral values: no address, no content hash, each of the type WordPress expects.
     *
     * @param int $attachmentId The attachment.
     * @param array{guid:string,post_name:string,post_title:string} $post The post's columns.
     * @param list<array{meta_id:int,meta_key:string,meta_value:string}> $meta The meta rows.
     * @param string $home The site's home address.
     *
     * @return array{post:array{guid:string,post_name:string,post_title:string},meta:array<int,string>} The columns, and each meta row's value by meta_id.
     */
    public static function neutral(int $attachmentId, array $post, array $meta, string $home): array {

        $name   = 'fflmonkey-locked-' . $attachmentId;
        $file   = 'ffl-cdn/locked-' . $attachmentId . '.' . self::extension($meta);
        $values = [];

        foreach ($meta as $row) {
            $values[$row['meta_id']] = self::neutralMeta($row['meta_key'], $row['meta_value'], $file);
        }

        return [
            'post' => [
                'guid'       => rtrim($home, '/') . '/?attachment_id=' . $attachmentId,
                'post_name'  => $name,
                'post_title' => self::revealsFile($post['post_title'], $meta) ? $name : $post['post_title'],
            ],
            'meta' => $values,
        ];
    }

    /**
     * A product's neutral values: no address, no list of addresses.
     *
     * @param list<array{meta_id:int,meta_key:string,meta_value:string}> $meta The product's photograph meta rows.
     *
     * @return array<int,string> Each meta row's value by meta_id.
     */
    public static function neutralProduct(array $meta): array {

        $values = [];

        foreach ($meta as $row) {
            $values[$row['meta_id']] = $row['meta_key'] === '_fflmonkey_gallery_image_urls' ? 'a:0:{}' : '';
        }

        return $values;
    }

    /**
     * One meta row's neutral value.
     *
     * @param string $key The meta key.
     * @param string $value The stored value.
     * @param string $file The neutral attached file.
     *
     * @return string The neutral stored value.
     */
    private static function neutralMeta(string $key, string $value, string $file): string {

        switch ($key) {
            case '_wp_attached_file':
                return $file;
            case '_wp_attachment_metadata':
                $metadata         = self::storedArray($value);
                $metadata['file'] = $file;

                // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_serialize -- written back exactly as WordPress stores an array.
                return serialize($metadata);
            case '_fflmonkey_image_variants':
                return 'a:0:{}';
            default:
                return '';
        }
    }

    /**
     * A stored array, as WordPress serialised it.
     *
     * @param string $value The stored value.
     *
     * @return array<mixed> The array, empty when it is not one.
     */
    private static function storedArray(string $value): array {

        if (strncmp($value, 'a:', 2) !== 0) {
            return [];
        }

        // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize -- our own attachment's metadata, no objects allowed.
        $array = unserialize($value, ['allowed_classes' => false]);

        return is_array($array) ? $array : [];
    }

    /**
     * The attached file's extension, when it is an image's.
     *
     * @param list<array{meta_id:int,meta_key:string,meta_value:string}> $meta The meta rows.
     *
     * @return string The extension, webp when it has none.
     */
    private static function extension(array $meta): string {

        foreach ($meta as $row) {
            if ($row['meta_key'] === '_wp_attached_file') {
                $extension = strtolower(pathinfo($row['meta_value'], PATHINFO_EXTENSION));

                return in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif'], true) ? $extension : 'webp';
            }
        }

        return 'webp';
    }

    /**
     * Whether a title carries the photograph's file name or content hash.
     *
     * @param string $title The title.
     * @param list<array{meta_id:int,meta_key:string,meta_value:string}> $meta The meta rows.
     *
     * @return bool True when it does.
     */
    private static function revealsFile(string $title, array $meta): bool {

        foreach ($meta as $row) {
            if (!in_array($row['meta_key'], ['_wp_attached_file', '_fflmonkey_image_content_sha'], true) || $row['meta_value'] === '') {
                continue;
            }

            $needle = $row['meta_key'] === '_wp_attached_file' ? pathinfo($row['meta_value'], PATHINFO_FILENAME) : $row['meta_value'];

            if ($needle !== '' && stripos($title, $needle) !== false) {
                return true;
            }
        }

        return false;
    }
}
