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

/**
 * Declares on the document every font a stylesheet in a shadow root declares with `@font-face`, which the browser
 * does not load from inside the shadow root. A family the document already had before the call is left as it is; every
 * face of a family it did not have is declared, whatever its weight and style.
 *
 * @param sheet The stylesheet attached inside the shadow root.
 */
export function declareFontsOnDocument(sheet: CSSStyleSheet | null): void {
    if (!sheet || typeof FontFace === 'undefined' || typeof CSSFontFaceRule === 'undefined' || !document.fonts) return;

    const documentFamilies = familiesOf(document.fonts);

    for (const rule of Array.from(sheet.cssRules)) {
        if (rule instanceof CSSFontFaceRule) declareFont(rule.style, documentFamilies);
    }
}

/**
 * Adds one `@font-face` rule's font to the document's fonts, unless the document already had its family.
 *
 * @param descriptors The rule's descriptors: its family, source, weight and style.
 * @param documentFamilies The families the document had before the sheet's fonts were declared.
 */
function declareFont(descriptors: CSSStyleDeclaration, documentFamilies: ReadonlySet<string>): void {
    const family = unquoted(descriptors.getPropertyValue('font-family'));
    const source = descriptors.getPropertyValue('src');

    if (family === '' || source === '' || documentFamilies.has(family)) return;

    document.fonts.add(new FontFace(family, source, faceDescriptors(descriptors)));
}

/**
 * The families a set of fonts holds.
 *
 * @param fonts The document's fonts.
 * @returns Each family's name, unquoted.
 */
function familiesOf(fonts: FontFaceSet): ReadonlySet<string> {
    return new Set(Array.from(fonts, face => unquoted(face.family)));
}

/**
 * The weight and style a rule gives its font, leaving out what it does not set.
 *
 * @param descriptors The rule's descriptors.
 * @returns The font's descriptors.
 */
function faceDescriptors(descriptors: CSSStyleDeclaration): FontFaceDescriptors {
    const weight = descriptors.getPropertyValue('font-weight');
    const style = descriptors.getPropertyValue('font-style');

    return { ...(weight === '' ? {} : { weight }), ...(style === '' ? {} : { style }) };
}

/**
 * A family name without the quotes CSS may write round it.
 *
 * @param family The name as written.
 * @returns The bare name.
 */
function unquoted(family: string): string {
    return family.trim().replace(/^(["'])(.*)\1$/, '$2');
}
