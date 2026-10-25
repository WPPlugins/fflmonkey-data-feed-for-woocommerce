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

import { useEffect, useState } from 'react';

import { useHost } from '../../host/context';

/**
 * How many of the store's products are the merchant's own, asked of the store once.
 *
 * @returns The count, or null while it is asked or when the store cannot say.
 */
export function useOwnProducts(): number | null {
    const host = useHost();
    const [count, setCount] = useState<number | null>(null);

    useEffect(() => {
        const store = host.categories;
        if (!store) return;

        let isCurrent = true;
        store
            .ownProductCount()
            .then(found => isCurrent && setCount(found))
            .catch(() => isCurrent && setCount(null));

        return () => {
            isCurrent = false;
        };
    }, [host]);

    return count;
}
