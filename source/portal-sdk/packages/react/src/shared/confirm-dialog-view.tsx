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
import type { HTMLAttributes, Ref } from 'react';

import { t } from '../i18n/index';
import type { ConfirmOptions } from './confirm-options';
import { confirmButtonClassOf, iconOf, toneOf } from './confirm-tone';

type ConfirmDialogViewProps = {
    dialogRef: Ref<HTMLDialogElement>;
    backdropHandlers: HTMLAttributes<HTMLDialogElement>;
    openRequest: ConfirmOptions | null;
    typedWord: string;
    isTypedWordMissing: boolean;
    onTypedWordChange: (typedWord: string) => void;
    onConfirm: () => void;
    onCancel: () => void;
    /** Escape pressed: the dialog fades out like any other close. */
    onEscape: (event: { preventDefault: () => void }) => void;
    onClose: () => void;
};

/** The confirmation dialog's markup: an icon in the question's tone beside the title, a close cross, and the answers in a band at the foot. Renders what it is given and nothing more. */
export function ConfirmDialogView({
    dialogRef,
    backdropHandlers,
    openRequest,
    typedWord,
    isTypedWordMissing,
    onTypedWordChange,
    onConfirm,
    onCancel,
    onEscape,
    onClose,
}: ConfirmDialogViewProps) {
    return (
        <dialog
            ref={dialogRef}
            {...backdropHandlers}
            onClose={onClose}
            onCancel={onEscape}
            className={openRequest?.className ? `confirm-dialog ${openRequest.className}` : 'confirm-dialog'}
            aria-labelledby="confirm-dialog-title"
            aria-describedby={openRequest?.body || openRequest?.lines ? 'confirm-dialog-body' : undefined}
        >
            {openRequest && (
                <div className="confirm-dialog-inner">
                    <button type="button" className="confirm-dialog-close" aria-label={t('Close')} onClick={onCancel}>
                        <X aria-hidden="true" />
                    </button>
                    <div className="confirm-dialog-top">
                        <ToneIcon request={openRequest} />
                        <div className="confirm-dialog-text">
                            <h2 id="confirm-dialog-title" className="confirm-dialog-title">
                                {openRequest.title}
                            </h2>

                            {openRequest.body && !openRequest.lines && (
                                <p id="confirm-dialog-body" className="confirm-dialog-body">
                                    {openRequest.body}
                                </p>
                            )}

                            {openRequest.lines && (
                                <div id="confirm-dialog-body" className="confirm-dialog-body confirm-dialog-lines">
                                    {openRequest.lines.map(line => <p key={line}>{line}</p>)}
                                </div>
                            )}

                            {openRequest.requireTyped && (
                                <p className="confirm-dialog-field">
                                    <label htmlFor="confirm-dialog-typed">{t('Type {word} to confirm:', { word: openRequest.requireTyped })}</label>
                                    <input
                                        id="confirm-dialog-typed"
                                        type="text"
                                        value={typedWord}
                                        placeholder={openRequest.requireTyped}
                                        autoComplete="off"
                                        spellCheck={false}
                                        autoFocus
                                        onChange={event => onTypedWordChange(event.currentTarget.value)}
                                    />
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="confirm-dialog-actions">
                        <button
                            type="button"
                            className="button"
                            autoFocus={openRequest.destructive && !openRequest.requireTyped}
                            onClick={onCancel}
                        >
                            {openRequest.cancelLabel ?? t('Cancel')}
                        </button>
                        <button
                            type="button"
                            className={confirmButtonClassOf(openRequest)}
                            autoFocus={!openRequest.destructive && !openRequest.requireTyped}
                            disabled={isTypedWordMissing}
                            title={
                                isTypedWordMissing
                                    ? t('Type {word} in the box above to enable this.', { word: openRequest.requireTyped ?? '' })
                                    : undefined
                            }
                            onClick={onConfirm}
                        >
                            {openRequest.confirmLabel ?? t('Confirm')}
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
}

/**
 * The round icon in the question's tone.
 *
 * @param props         The question.
 * @param props.request What is asked.
 * @returns The icon.
 */
function ToneIcon({ request }: { request: ConfirmOptions }) {
    const Icon = iconOf(request);

    return (
        <span className={`confirm-dialog-tone confirm-dialog-tone--${toneOf(request)}`} aria-hidden="true">
            <Icon />
        </span>
    );
}
