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

import type { SupportReaction } from '../api';
import { reactionTitle } from '../lib/reactions';
import { t } from '../../../i18n/index';

type ReactionsProps = { reactions: SupportReaction[]; onToggle: (emoji: string) => void };

/**
 * A message's reactions on its corner, one chip per emoji with its count; pressing one adds the store's or takes it back.
 *
 * @param props.reactions The message's reactions.
 * @param props.onToggle Called with the emoji of the chip pressed.
 * @returns The chips.
 */
export function Reactions({ reactions, onToggle }: ReactionsProps) {
    return (
        <div className="ffl-reactions">
            {reactions.map(reaction => (
                <button
                    key={reaction.emoji}
                    type="button"
                    className={reaction.is_yours ? 'ffl-reaction is-mine' : 'ffl-reaction'}
                    data-tip={reactionTitle(reaction)}
                    data-tip-side="top"
                    aria-label={t('{emoji} from {names}', { emoji: reaction.emoji, names: reactionTitle(reaction) })}
                    aria-pressed={reaction.is_yours}
                    onClick={() => onToggle(reaction.emoji)}
                >
                    {reaction.emoji}
                    <span>{reaction.count}</span>
                </button>
            ))}
        </div>
    );
}
