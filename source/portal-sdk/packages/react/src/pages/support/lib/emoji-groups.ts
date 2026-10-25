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

import { Apple, Car, Flag, Hand, Heart, Lightbulb, type LucideIcon, PawPrint, Search, Smile, Trophy } from 'lucide-react';

import { t } from '../../../i18n/index';

/**
 * A picker section's name, as its tab and heading say it.
 *
 * @param id The Unicode group's id, or "results" for the search's matches.
 * @returns The name.
 */
export function emojiGroupLabel(id: string): string {
    switch (id) {
        case 'smileys-emotion':
            return t('Smileys & emotion');
        case 'people-body':
            return t('People & body');
        case 'animals-nature':
            return t('Animals & nature');
        case 'food-drink':
            return t('Food & drink');
        case 'travel-places':
            return t('Travel & places');
        case 'activities':
            return t('Activities');
        case 'objects':
            return t('Objects');
        case 'symbols':
            return t('Symbols');
        case 'flags':
            return t('Flags');
        default:
            return t('Search results');
    }
}

/** Each section's tab icon. */
const ICONS: Readonly<Record<string, LucideIcon>> = {
    'smileys-emotion': Smile,
    'people-body': Hand,
    'animals-nature': PawPrint,
    'food-drink': Apple,
    'travel-places': Car,
    activities: Trophy,
    objects: Lightbulb,
    symbols: Heart,
    flags: Flag,
};

/**
 * A picker section's tab icon.
 *
 * @param id The Unicode group's id.
 * @returns The icon.
 */
export function emojiGroupIcon(id: string): LucideIcon {
    return ICONS[id] ?? Search;
}
