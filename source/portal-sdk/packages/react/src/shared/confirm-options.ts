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

/** The window's tone, shown by the colour of the icon beside the title. */
export type ConfirmTone = 'danger' | 'warn' | 'neutral';

/** The icon beside the title. */
export type ConfirmIcon = 'alert' | 'info' | 'pause' | 'route' | 'unsaved';

/** What a confirmation asks, and how its buttons read. */
export type ConfirmOptions = {
    /** The question, phrased so the confirm button answers it. */
    title: string;
    /** Consequences, or what can be undone. */
    body?: string;
    /** Consequences said one to a line, in place of `body`. */
    lines?: string[];
    /** Names the action, "Disconnect" rather than "Confirm". */
    confirmLabel?: string;
    cancelLabel?: string;
    /** Paints the confirm button as destructive and focuses Cancel. */
    destructive?: boolean;
    /** A word the merchant must type before confirming, compared trimmed and case-insensitively. */
    requireTyped?: string;
    /** An extra class on the dialog, for a screen whose design sizes it differently. */
    className?: string;
    /** The tone; danger when destructive, neutral otherwise. */
    tone?: ConfirmTone;
    /** The icon; the tone's own when absent. */
    icon?: ConfirmIcon;
};

export type AskForConfirmation = (options: ConfirmOptions) => Promise<boolean>;
