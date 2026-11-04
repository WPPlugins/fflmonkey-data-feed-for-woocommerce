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

import { Plus, Reply } from 'lucide-react';

import type { BarPlacement } from '../lib/placement';
import { QUICK_REACTIONS } from '../lib/reactions';
import { t } from '../../../i18n/index';

type ReactionBarProps = {
    placement: BarPlacement;
    onReact: (emoji: string) => void;
    onMore: (anchor: HTMLElement) => void;
    onReply?: () => void;
};

/**
 * The round bar a message shows when pointed at: six reactions, "+" for every emoji, and Reply where it can be answered.
 *
 * @param props.placement Beside the message, above it or below it.
 * @param props.onReact Called with the reaction pressed.
 * @param props.onMore Opens the full emoji list, by the "+" pressed.
 * @param props.onReply Starts a reply to the message; none on a solved ticket.
 * @returns The toolbar.
 */
export function ReactionBar({ placement, onReact, onMore, onReply }: ReactionBarProps) {
    return (
        <div className={`ffl-react-bar ffl-react-bar--${placement}`} role="toolbar" aria-label={t('React or reply')}>
            {QUICK_REACTIONS.map(emoji => (
                <button key={emoji} type="button" aria-label={t('React with {emoji}', { emoji })} data-tip={t('React with {emoji}', { emoji })} data-tip-side="top" onClick={() => onReact(emoji)}>
                    {emoji}
                </button>
            ))}
            <button
                type="button"
                className="ffl-react-bar__more"
                aria-label={t('More reactions')}
                data-tip={t('More reactions')}
                data-tip-side="top"
                aria-haspopup="dialog"
                onClick={event => onMore(event.currentTarget)}
            >
                <Plus className="ffl-icon" aria-hidden="true" />
            </button>
            {onReply && (
                <button type="button" className="ffl-react-bar__reply" aria-label={t('Reply')} data-tip={t('Reply')} data-tip-side="top" onClick={onReply}>
                    <Reply className="ffl-icon" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
