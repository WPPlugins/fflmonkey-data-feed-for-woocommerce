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

import { useAuthorAvatar } from '../hooks/use-author-avatar';

type AuthorAvatarProps = { isMine: boolean; letters: string; pictureUrl?: string | null };

/**
 * Who wrote a run of messages: the picture they chose, or their initials.
 *
 * @param props.isMine Whether the store wrote them.
 * @param props.letters The initials.
 * @param props.pictureUrl The picture's address, when they have one.
 * @returns The avatar.
 */
export function AuthorAvatar({ isMine, letters, pictureUrl }: AuthorAvatarProps) {
    const avatar = useAuthorAvatar(pictureUrl);

    return (
        <span className={isMine ? 'ffl-av ffl-av--mine' : 'ffl-av ffl-av--theirs'} aria-hidden="true">
            {avatar.pictureUrl ? <img src={avatar.pictureUrl} alt="" onError={avatar.markBroken} /> : letters}
        </span>
    );
}
