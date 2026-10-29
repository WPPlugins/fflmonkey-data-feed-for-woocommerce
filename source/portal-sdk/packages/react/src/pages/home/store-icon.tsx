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

import { useImageFallback } from '../../shared/use-image-fallback';

/**
 * The store's own icon beside its name, or nothing when it has none or the
 * image does not load.
 *
 * @param props        The icon.
 * @param props.source The icon's address, or nothing.
 * @returns The image, or nothing.
 */
export function StoreIcon({ source }: { source: string | null | undefined }) {
    const icon = useImageFallback(source);

    if (!icon.isShown) {
        return null;
    }

    return (
        <img
            className="hd-store-icon"
            src={source ?? undefined}
            alt=""
            width={20}
            height={20}
            decoding="async"
            onError={icon.onError}
        />
    );
}
