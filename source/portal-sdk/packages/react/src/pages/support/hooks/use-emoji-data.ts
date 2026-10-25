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

import type { EmojiData, EmojiGroup } from '../lib/emoji-search';

let emojiPromise: Promise<EmojiData> | null = null;

/** The emoji list, a separate chunk loaded the first time the picker opens. */
function loadEmoji(): Promise<EmojiData> {
    emojiPromise ??= import('../lib/emoji-data.json').then(module => (module.default ?? module) as unknown as EmojiData);

    return emojiPromise;
}

/**
 * Every emoji the picker offers, by group, once its chunk has loaded.
 *
 * @returns The groups, or null while they load, and whether loading failed.
 */
export function useEmojiData() {
    const [groups, setGroups] = useState<EmojiGroup[] | null>(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        let isLive = true;
        loadEmoji()
            .then(data => isLive && setGroups(data.groups))
            .catch(() => {
                emojiPromise = null;
                if (isLive) setHasFailed(true);
            });

        return () => {
            isLive = false;
        };
    }, []);

    return { groups, hasFailed };
}
