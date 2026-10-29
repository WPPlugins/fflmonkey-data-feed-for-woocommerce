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

import { Info, Pause, RotateCcw, Save, TriangleAlert, type LucideIcon } from 'lucide-react';

import type { ConfirmIcon, ConfirmOptions, ConfirmTone } from './confirm-options';

const ICONS: Record<ConfirmIcon, LucideIcon> = {
    alert: TriangleAlert,
    info: Info,
    pause: Pause,
    route: RotateCcw,
    unsaved: Save,
};

const ICON_FOR_TONE: Record<ConfirmTone, ConfirmIcon> = {
    danger: 'alert',
    warn: 'unsaved',
    neutral: 'info',
};

/**
 * The window's tone: what it asks for, red to destroy, amber to lose work, tan otherwise.
 *
 * @param options The question.
 * @returns The tone it names, or danger for a destructive one and neutral for any other.
 */
export function toneOf(options: ConfirmOptions): ConfirmTone {
    return options.tone ?? (options.destructive ? 'danger' : 'neutral');
}

/**
 * The answer button's class: amber to lose work, red to destroy, the primary otherwise.
 *
 * @param options The question.
 * @returns The button's classes.
 */
export function confirmButtonClassOf(options: ConfirmOptions): string {
    if (!options.destructive) return 'button button-primary';

    return toneOf(options) === 'warn' ? 'button button-warn' : 'button button-danger';
}

/**
 * The icon beside the title.
 *
 * @param options The question.
 * @returns The icon it names, or its tone's.
 */
export function iconOf(options: ConfirmOptions): LucideIcon {
    return ICONS[options.icon ?? ICON_FOR_TONE[toneOf(options)]];
}
