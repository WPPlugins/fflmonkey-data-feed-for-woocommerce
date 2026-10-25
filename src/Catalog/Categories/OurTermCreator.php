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

use WP_Error;
use Fflmonkey\Feed\Support\PluginLog;
use Fflmonkey\Feed\Catalog\CategorySynchronizer;

/**
 * Creates a term of our tree under its parent; a term already there is adopted and left where it is.
 */
final class OurTermCreator {

    /**
     * @readonly
     *
     * @var TermNaming
     */
    private $naming;

    /**
     * Wires the naming.
     *
     * @param TermNaming $naming The name and slug a term is created with.
     */
    public function __construct(TermNaming $naming) {

        $this->naming = $naming;
    }

    /**
     * Creates the term, stamped with its canonical slug.
     *
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     * @param int $parentId The term to create it under; 0 for the root.
     *
     * @return int|null The term id, or null when it could not be created and the failure was logged.
     */
    public function create(string $canonicalSlug, int $parentId): ?int {

        $name = $this->naming->displayName($canonicalSlug);
        $slug = $this->naming->wordpressSlug($canonicalSlug);

        $result = wp_insert_term($name, CategorySynchronizer::TAXONOMY, [
            'slug'   => $slug,
            'parent' => $parentId,
        ]);

        if (is_wp_error($result)) {
            return $this->adopt($result, $canonicalSlug, $slug);
        }

        $termId = (int) $result['term_id'];
        update_term_meta($termId, CategorySynchronizer::META_CANONICAL_SLUG, $canonicalSlug);

        return $termId;
    }

    /**
     * Adopts the term the insert collided with: stamped with the canonical slug and marked adopted before it is returned.
     *
     * @param WP_Error $error What wp_insert_term() answered.
     * @param string $canonicalSlug The backend's dot-namespaced slug.
     * @param string $slug The WordPress slug the insert asked for.
     *
     * @return int|null The adopted term id, or null when there was no term to adopt.
     */
    private function adopt(WP_Error $error, string $canonicalSlug, string $slug): ?int {

        $existingId = InsertCollision::existingTermId($error, $slug);

        if ($existingId === null) {
            PluginLog::write('warning', sprintf(
                'Could not create category "%s": %s',
                $canonicalSlug,
                $error->get_error_message()
            ));

            return null;
        }

        update_term_meta($existingId, CategorySynchronizer::META_CANONICAL_SLUG, $canonicalSlug);
        update_term_meta($existingId, CategorySynchronizer::META_ADOPTED, '1');

        PluginLog::write('warning', sprintf(
            'Adopted existing category "%s" (term %d) for %s, left where it is.',
            $slug,
            $existingId,
            $canonicalSlug
        ));

        return $existingId;
    }
}
