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

import { activateLanguage, languageOf, type Catalog } from '../../../core/src/index';

/** The languages the screens speak besides English, each fetched only when a merchant reads it. */
const CATALOGS: Readonly<Record<string, () => Promise<Catalog>>> = {
    es: () => import('./es/index').then(module => module.ES),
};

const loaded: Record<string, Catalog> = {};

/**
 * Makes a locale's language active when it needs no fetching: English, one the screens do not speak, or one already fetched.
 *
 * @param locale The host's locale, such as `es_MX`.
 * @returns Whether the language is active; false when it has to be fetched first.
 */
export function applyLanguage(locale: string | undefined): boolean {
    const language = languageOf(locale);

    if (!(language in CATALOGS)) {
        activateLanguage(undefined, {});

        return true;
    }

    if (!(language in loaded)) return false;

    activateLanguage(locale, loaded[language]);

    return true;
}

/**
 * Fetches a locale's language and makes it active; English when it cannot be fetched.
 *
 * @param locale The host's locale, such as `es_MX`.
 * @returns Once the language, or English, is active.
 */
export async function loadLanguage(locale: string | undefined): Promise<void> {
    if (applyLanguage(locale)) return;

    const language = languageOf(locale);

    try {
        loaded[language] = await CATALOGS[language]();
        activateLanguage(locale, loaded[language]);
    } catch {
        activateLanguage(undefined, {});
    }
}
