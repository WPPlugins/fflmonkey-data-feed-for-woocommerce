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

/** One emoji and its Unicode name. */
export type EmojiEntry = readonly [emoji: string, name: string];

/** One of Unicode's emoji groups, in its order. */
export type EmojiGroup = { id: string; emoji: EmojiEntry[] };

/** The bundled list, as `emoji-data.json` holds it. */
export type EmojiData = { source: string; notice: string; groups: EmojiGroup[] };

/** One section the picker draws: a group, or the search's matches. */
export type EmojiSection = { id: string; emoji: EmojiEntry[] };

/**
 * Text folded for matching: lower case, accents dropped.
 *
 * @param text The text.
 * @returns "cote d'ivoire" for "Côte d’Ivoire".
 */
export function foldForSearch(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[’‘]/g, "'")
        .toLowerCase();
}

/**
 * The emoji whose names hold every word typed, each as the start of a word: "thu up" finds "thumbs up".
 *
 * @param groups The bundled groups.
 * @param query What was typed.
 * @returns The matches in Unicode's order; every emoji for an empty query.
 */
export function searchEmoji(groups: EmojiGroup[], query: string): EmojiEntry[] {
    const words = foldForSearch(query).split(/[^\p{L}\p{N}']+/u).filter(word => word !== '');
    const all = groups.flatMap(group => group.emoji);
    if (words.length === 0) return all;

    return all.filter(([, name]) => {
        const nameWords = foldForSearch(name).split(/[^\p{L}\p{N}']+/u);

        return words.every(word => nameWords.some(nameWord => nameWord.startsWith(word)));
    });
}

/**
 * What the picker lists: every group, or one section of matches while something is typed.
 *
 * @param groups The bundled groups.
 * @param query What was typed.
 * @returns The sections in order.
 */
export function pickerSections(groups: EmojiGroup[], query: string): EmojiSection[] {
    if (query.trim() === '') return groups;

    return [{ id: 'results', emoji: searchEmoji(groups, query) }];
}
