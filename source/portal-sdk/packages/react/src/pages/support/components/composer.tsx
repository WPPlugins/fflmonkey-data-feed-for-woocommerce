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

import { Paperclip, Send } from 'lucide-react';

import type { SupportMessage, SupportThread } from '../api';
import { IS_MAC, useComposer } from '../hooks/use-composer';
import type { Drafts } from '../lib/draft';
import { ACCEPT } from '../lib/files';
import { ComposerQuote } from './reply-quote';
import { Tray } from './tray';
import { t } from '../../../i18n/index';

type ComposerProps = {
    ticket: SupportThread;
    drafts: Drafts;
    onSent: () => void;
    contactName?: string;
    replyingTo?: SupportMessage | null;
    onCancelReply?: () => void;
    shouldTakeFocus?: boolean;
};

/**
 * The reply box under the thread: the message being answered, attach, write, and send once the files are up.
 *
 * @param props.ticket The ticket replied to.
 * @param props.drafts The screen's drafts.
 * @param props.onSent Called once a reply was sent.
 * @param props.contactName The signed-in person's name, sent with the reply.
 * @param props.replyingTo The message the reply answers, when Reply was pressed on one.
 * @param props.onCancelReply Stops answering that message.
 * @param props.shouldTakeFocus Whether the box takes the cursor as it appears.
 * @returns The form.
 */
export function Composer({ ticket, drafts, onSent, contactName, replyingTo = null, onCancelReply, shouldTakeFocus = false }: ComposerProps) {
    const composer = useComposer(ticket, drafts, onSent, contactName, replyingTo, onCancelReply, shouldTakeFocus);

    return (
        <form
            className={composer.isSending ? 'ffl-composer is-sending' : 'ffl-composer'}
            onSubmit={event => {
                event.preventDefault();
                void composer.send();
            }}
        >
            {composer.error && (
                <p className="ffl-composer__error" role="alert">
                    {composer.error}
                </p>
            )}
            {composer.quote && <ComposerQuote name={composer.quote.name} text={composer.quote.text} onCancel={composer.cancelReply} />}
            <div className="ffl-composer__box">
                <Tray files={composer.draft.files} onRemove={composer.removeFile} onRetry={composer.retryFile} />
                <div className="ffl-composer__row">
                    <button type="button" className="ffl-composer__attach" aria-label={t('Attach files')} data-tip={t('Attach files')} data-tip-side="top" onClick={() => composer.filePicker.current?.click()}>
                        <Paperclip className="ffl-icon" />
                    </button>
                    <input
                        ref={composer.filePicker}
                        type="file"
                        multiple
                        accept={ACCEPT}
                        hidden
                        tabIndex={-1}
                        aria-label={t('Choose files to attach')}
                        onChange={event => {
                            composer.attach(event.target.files);
                            event.target.value = '';
                        }}
                    />
                    <textarea
                        ref={composer.replyBox}
                        rows={1}
                        maxLength={5000}
                        value={composer.draft.text}
                        placeholder={t('Reply to FFL Monkey')}
                        aria-label={t('Your reply')}
                        onChange={event => composer.setText(event.target.value)}
                        onKeyDown={composer.onKeyDown}
                        onPaste={composer.onPaste}
                    />
                    <button
                        type="submit"
                        className="ffl-composer__send"
                        aria-label={t('Send reply')}
                        data-tip={composer.isReady ? t('Send reply') : t('Sends once the files have uploaded')}
                        data-tip-side="top"
                        data-tip-align="end"
                        disabled={!composer.canSend}
                    >
                        <Send className="ffl-icon" />
                    </button>
                </div>
            </div>
            <p className="ffl-composer__hint">
                <span role="status">{composer.hint}</span>
                <span className="ffl-composer__keys">{IS_MAC ? t('⌘ Enter to send') : t('Ctrl Enter to send')}</span>
            </p>
        </form>
    );
}
