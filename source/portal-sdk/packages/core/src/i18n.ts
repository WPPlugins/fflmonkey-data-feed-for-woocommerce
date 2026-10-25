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

/* The screens' words in the merchant's language. English is the key: a string with no translation reads as written. */

/** One translation: a string, or the singular and plural forms of a counted phrase. */
export type Translation = string | readonly [one: string, other: string];

/** A language's translations, by their English. */
export type Catalog = Readonly<Record<string, Translation>>;

/** Values a phrase's `{name}` placeholders are filled from. */
export type PhraseValues = Readonly<Record<string, string | number>>;

type ActiveLanguage = { language: string; locale: string; catalog: Catalog };

const ENGLISH: ActiveLanguage = { language: 'en', locale: 'en-US', catalog: {} };

let active: ActiveLanguage = ENGLISH;

/**
 * The language of a locale, in either WordPress's form or BCP 47's.
 *
 * @param locale A locale such as `es_MX` or `es-ES`, or nothing.
 * @returns The language, such as `es`; `en` when there is none.
 */
export function languageOf(locale: string | undefined): string {
    const language = (locale ?? '').trim().toLowerCase().split(/[-_]/)[0];

    return /^[a-z]{2,3}$/.test(language) ? language : 'en';
}

/**
 * A locale in BCP 47's form, for the browser's date formatting.
 *
 * @param locale A locale such as `es_MX`.
 * @returns The same locale as `es-MX`.
 */
export function bcp47(locale: string): string {
    return locale.trim().replace(/_/g, '-');
}

/**
 * Makes a language the one every phrase is read in.
 *
 * @param locale The host's locale, such as `es_MX`.
 * @param catalog That language's translations; empty for English.
 */
export function activateLanguage(locale: string | undefined, catalog: Catalog): void {
    const language = languageOf(locale);

    active = language === 'en' ? ENGLISH : { language, locale: bcp47(locale ?? language), catalog };
}

/**
 * The language phrases are read in.
 *
 * @returns The language, such as `es`.
 */
export function currentLanguage(): string {
    return active.language;
}

/**
 * The locale to format a date in: the merchant's in another language, the caller's own in English.
 *
 * @param english The locale the English screens format the date in; nothing for the browser's own.
 * @returns The locale to pass to `toLocaleDateString()` and friends.
 */
export function dateLocale(english?: string): string | undefined {
    return active.language === 'en' ? english : active.locale;
}

/**
 * A phrase in the merchant's language, its placeholders filled.
 *
 * @param english The phrase in English, with `{name}` placeholders.
 * @param values What each placeholder reads.
 * @returns The phrase.
 */
export function t(english: string, values?: PhraseValues): string {
    const translation = active.catalog[english];

    return fill(typeof translation === 'string' ? translation : english, values);
}

/**
 * A phrase whose translation depends on what it describes, such as "Active" for a key or for a rule.
 *
 * @param context What the phrase describes, in a word or two of English.
 * @param english The phrase in English, with `{name}` placeholders.
 * @param values What each placeholder reads.
 * @returns The phrase.
 */
export function tx(context: string, english: string, values?: PhraseValues): string {
    const translation = active.catalog[`${context}\u0004${english}`];

    return fill(typeof translation === 'string' ? translation : english, values);
}

/**
 * A counted phrase in the merchant's language: its singular for one, its plural otherwise.
 *
 * @param one The phrase for one, in English, such as `{count} product`.
 * @param other The phrase for any other count, such as `{count} products`.
 * @param count The count that picks the form, and fills `{count}` unless the values say otherwise.
 * @param values What each other placeholder reads.
 * @returns The phrase.
 */
export function tn(one: string, other: string, count: number, values?: PhraseValues): string {
    const translation = active.catalog[one];
    const forms = Array.isArray(translation) ? translation : [one, other];

    return fill(count === 1 ? forms[0] : forms[1], { count: String(count), ...values });
}

/**
 * Marks a phrase kept in a constant for translation where it is shown, with `t()`.
 *
 * @param english The phrase in English.
 * @returns The same phrase, untranslated.
 */
export function msg(english: string): string {
    return english;
}

/**
 * Fills a phrase's `{name}` placeholders; one with no value is left as written.
 *
 * @param phrase The phrase.
 * @param values What each placeholder reads.
 * @returns The phrase, filled.
 */
function fill(phrase: string, values?: PhraseValues): string {
    if (!values) return phrase;

    return phrase.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));
}
