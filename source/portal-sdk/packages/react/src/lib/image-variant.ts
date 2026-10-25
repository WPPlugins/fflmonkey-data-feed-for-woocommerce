/**
 * FFL Monkey merchant screens (@fflmonkey/portal-sdk).
 *
 * The merchant's admin screens for Data Feed and FFL Checkout, compiled into
 * the plugins and the backend.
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
 * @author    FFL Monkey <support@fflmonkey.com>
 * @copyright 2026 FFL Monkey
 * @license   https://www.gnu.org/licenses/gpl-2.0.html GPL-2.0-or-later
 * @link      https://fflmonkey.com
 */

/* Picking a catalog photograph's rendition by the width it is drawn at; rendition names are opaque. */

/** One rendition of a photograph, with its own size. */
export type ImageVariant = {
    url: string;
    width: number | null;
    height: number | null;
    bytes: number | null;
};

/** A photograph: its largest rendition, and every rendition by name. */
export type CatalogPhoto = {
    url: string;
    variants: Record<string, ImageVariant>;
};

/**
 * The rendition to draw at a width: the smallest at least that wide, else the largest there is. Renditions with no
 * recorded width are skipped.
 *
 * @param photo The photograph's renditions.
 * @param targetWidth The width to cover, in pixels.
 * @returns The rendition, or null when none has a width.
 */
export function selectVariant(photo: Pick<CatalogPhoto, 'variants'>, targetWidth: number): ImageVariant | null {
    const usable = Object.values(photo.variants ?? {}).filter(
        (variant): variant is ImageVariant & { width: number } =>
            typeof variant?.width === 'number' && variant.width > 0 && typeof variant.url === 'string' && variant.url !== '',
    );

    if (usable.length === 0) return null;

    const covering = usable.filter(variant => variant.width >= targetWidth);
    if (covering.length > 0) return covering.reduce((best, variant) => (variant.width < best.width ? variant : best));

    return usable.reduce((best, variant) => (variant.width > best.width ? variant : best));
}

/**
 * The address to draw a photograph at a width.
 *
 * @param photo The photograph.
 * @param targetWidth The width to cover, in pixels.
 * @returns The chosen rendition's address, or the largest rendition's when none qualifies.
 */
export function photoUrl(photo: CatalogPhoto, targetWidth: number): string {
    return selectVariant(photo, targetWidth)?.url ?? photo.url;
}
