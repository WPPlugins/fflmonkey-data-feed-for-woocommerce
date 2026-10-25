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

import type { SupportReaction, SupportReactor } from '../api';
import { t } from '../../../i18n/index';

/** The reactions the bar over a message offers in one press. */
export const QUICK_REACTIONS: readonly string[] = ['👍', '❤️', '😂', '😮', '🙏', '✅'];

/**
 * A message's reactions with the store's own one of an emoji put on, or taken off when it is there.
 *
 * @param reactions The message's reactions.
 * @param emoji The emoji pressed.
 * @param name The name the store's reaction goes by.
 * @returns The reactions as they will be once the server agrees.
 */
export function toggleOwnReaction(reactions: SupportReaction[], emoji: string, name: string | null): SupportReaction[] {
    const existing = reactions.find(reaction => reaction.emoji === emoji);

    if (!existing) {
        return [...reactions, { emoji, count: 1, is_yours: true, reactors: [{ name, side: 'merchant', is_you: true }] }];
    }

    if (!existing.is_yours) {
        return reactions.map(reaction =>
            reaction === existing
                ? { ...reaction, count: reaction.count + 1, is_yours: true, reactors: [...reaction.reactors, { name, side: 'merchant', is_you: true }] }
                : reaction,
        );
    }

    if (existing.count <= 1) return reactions.filter(reaction => reaction !== existing);

    return reactions.map(reaction =>
        reaction === existing
            ? { ...reaction, count: reaction.count - 1, is_yours: false, reactors: reaction.reactors.filter(reactor => !reactor.is_you) }
            : reaction,
    );
}

/**
 * Who put a reaction there, for its chip's tooltip: "Dana Whitfield (you), Sam".
 *
 * @param reaction The reaction.
 * @returns The names, the store's own marked.
 */
export function reactionTitle(reaction: SupportReaction): string {
    return reaction.reactors.map(reactorName).join(', ');
}

/**
 * One person behind a reaction, as its tooltip names them.
 *
 * @param reactor The person.
 * @returns Their name, "(you)" after the store's own.
 */
function reactorName(reactor: SupportReactor): string {
    if (reactor.is_you) return reactor.name ? t('{name} (you)', { name: reactor.name }) : t('You');

    return reactor.name || t('FFL Monkey');
}
