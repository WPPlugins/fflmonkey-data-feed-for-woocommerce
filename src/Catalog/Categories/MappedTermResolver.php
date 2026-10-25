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

namespace Fflmonkey\Feed\Catalog\Categories;

use WP_Term;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * One of the merchant's own terms, by the slug they mapped a category onto: adopted when it exists, created at the root when not.
 */
final class MappedTermResolver {

    /**
     * @readonly
     *
     * @var TermNaming
     */
    private $naming;

    /**
     * Wires the naming.
     *
     * @param TermNaming $naming The name a term is created with.
     */
    public function __construct(TermNaming $naming) {

        $this->naming = $naming;
    }

    /**
     * Resolves the merchant's term, marked adopted either way; the canonical slug is never stamped on it.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug, which names the term when it is created.
     * @param string $targetSlug The merchant's term slug.
     *
     * @return int|null The term id, or null when it could not be created and the failure was logged.
     */
    public function resolve(string $canonicalSlug, string $targetSlug): ?int {

        $term = get_term_by('slug', $targetSlug, CategorySynchronizer::TAXONOMY);

        if ($term instanceof WP_Term) {
            return $this->adopt((int) $term->term_id);
        }

        $termId = $this->createAtRoot($canonicalSlug, $targetSlug);

        return $termId === null ? null : $this->adopt($termId);
    }

    /**
     * Creates the merchant's term at the root, or finds the one the insert collided with.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     * @param string $targetSlug The merchant's term slug.
     *
     * @return int|null The term id, or null when the failure was not a collision.
     */
    private function createAtRoot(string $canonicalSlug, string $targetSlug): ?int {

        $result = wp_insert_term($this->naming->displayName($canonicalSlug), CategorySynchronizer::TAXONOMY, [
            'slug' => $targetSlug,
        ]);

        if (!is_wp_error($result)) {
            return (int) $result['term_id'];
        }

        $existingId = InsertCollision::existingTermId($result, $targetSlug);

        if ($existingId === null) {
            PluginLog::write('warning', sprintf(
                'Could not map %s onto "%s": %s',
                $canonicalSlug,
                $targetSlug,
                $result->get_error_message()
            ));
        }

        return $existingId;
    }

    /**
     * Marks the term adopted, so it is never reparented.
     *
     * @param int $termId The term.
     *
     * @return int The same term id.
     */
    private function adopt(int $termId): int {

        update_term_meta($termId, CategorySynchronizer::META_ADOPTED, '1');

        return $termId;
    }
}
