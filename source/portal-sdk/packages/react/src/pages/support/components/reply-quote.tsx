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

import { X } from 'lucide-react';

import type { SupportReplyQuote } from '../api';
import { quoteName } from '../lib/quote';
import { t } from '../../../i18n/index';

type ReplyQuoteProps = { quote: SupportReplyQuote; onJump?: (messageId: number) => void };

/**
 * The message a reply answers, quoted at the top of the reply; pressing it goes to that message.
 *
 * @param props.quote The quoted message.
 * @param props.onJump Goes to the quoted message.
 * @returns The quote.
 */
export function ReplyQuote({ quote, onJump }: ReplyQuoteProps) {
    return (
        <button type="button" className="ffl-quote" data-tip={t('Show the message this answers')} onClick={() => onJump?.(quote.id)}>
            <b>{quoteName(quote)}</b>
            <span>{quote.snippet}</span>
        </button>
    );
}

type ComposerQuoteProps = { name: string; text: string; onCancel: () => void };

/**
 * The message being answered, above the reply box, with a way to stop answering it.
 *
 * @param props.name Who wrote it.
 * @param props.text Its words.
 * @param props.onCancel Stops replying to it; the words typed stay.
 * @returns The quote.
 */
export function ComposerQuote({ name, text, onCancel }: ComposerQuoteProps) {
    return (
        <div className="ffl-composer-quote">
            <div className="ffl-composer-quote__text">
                <b>{name}</b>
                <span>{text}</span>
            </div>
            <button type="button" aria-label={t('Cancel the reply')} data-tip={t('Cancel the reply')} data-tip-side="top" data-tip-align="end" onClick={onCancel}>
                <X className="ffl-icon" aria-hidden="true" />
            </button>
        </div>
    );
}
