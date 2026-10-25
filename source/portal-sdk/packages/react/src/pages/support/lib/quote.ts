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

import type { SupportMessage, SupportReplyQuote } from '../api';
import { t } from '../../../i18n/index';

/** A line that only greets ("Hi,", "Hello Dana"), which a quote skips. */
const GREETING = /^(hi|hello|hey)\b[^.!?]*,?$/i;

/**
 * Who wrote a quoted message, as the quote heads it: "Sam, FFL Monkey", or "You" for the store's own.
 *
 * @param quote The quoted message.
 * @returns The name.
 */
export function quoteName(quote: Pick<SupportReplyQuote, 'author' | 'author_name'>): string {
    if (quote.author === 'merchant') return t('You');

    return quote.author_name ? t('{name}, FFL Monkey', { name: quote.author_name }) : t('FFL Monkey');
}

/**
 * A message's words as a quote shows them: its first line that is not only a greeting, as the server quotes it.
 *
 * @param message The message being answered.
 * @returns The line, its spaces collapsed.
 */
export function messageQuoteText(message: Pick<SupportMessage, 'body'>): string {
    const lines = message.body.split(/\r?\n/).map(line => line.trim()).filter(line => line !== '');
    const line = lines.find(candidate => !GREETING.test(candidate)) ?? lines[0] ?? '';

    return line.replace(/\s+/g, ' ');
}
