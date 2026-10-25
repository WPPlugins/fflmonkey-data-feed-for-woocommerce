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

import { useCallback, useEffect, useRef, useState } from 'react';

import { useBackdropDismiss } from '../lib/backdrop';
import { activeElementFrom } from '../lib/dom';
import { cancelSoftly, closeDialog, isFading, showDialog } from './dialog-motion';

import type { AskForConfirmation, ConfirmOptions } from './confirm-options';

type OpenRequest = {
    options: ConfirmOptions;
    resolve: (answer: boolean) => void;
};

/** The state behind the confirmation dialog: which question is open, what was typed, and how it closes. */
export function useConfirmDialog() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const answerRef = useRef(false);
    const isSettledRef = useRef(false);
    const pendingRef = useRef<OpenRequest | null>(null);
    const [openRequest, setOpenRequest] = useState<OpenRequest | null>(null);
    const [typedWord, setTypedWord] = useState('');

    const ask = useCallback<AskForConfirmation>(options => {
        // A question still fading out keeps the answer it was given.
        pendingRef.current?.resolve(answerRef.current);
        openerRef.current = activeElementFrom(dialogRef.current);
        answerRef.current = false;
        isSettledRef.current = false;
        setTypedWord('');

        return new Promise<boolean>(resolve => {
            pendingRef.current = { options, resolve };
            setOpenRequest(pendingRef.current);
        });
    }, []);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (openRequest && (!dialog.open || isFading(dialog))) {
            showDialog(dialog);

            return;
        }

        if (!openRequest && dialog.open) {
            void closeDialog(dialog);
        }
    }, [openRequest]);

    const settle = (answer: boolean) => {
        if (isSettledRef.current) return;

        isSettledRef.current = true;
        answerRef.current = answer;
        void closeDialog(dialogRef.current);
    };

    const backdropHandlers = useBackdropDismiss(() => settle(false));

    const handleClose = () => {
        pendingRef.current?.resolve(answerRef.current);
        pendingRef.current = null;
        setOpenRequest(null);
        openerRef.current?.focus();
        openerRef.current = null;
    };

    return {
        ask,
        dialogRef,
        backdropHandlers,
        openRequest: openRequest?.options ?? null,
        typedWord,
        setTypedWord,
        isTypedWordMissing: isTypedWordMissing(openRequest?.options, typedWord),
        confirm: () => settle(true),
        cancel: () => settle(false),
        escape: cancelSoftly(() => settle(false)),
        handleClose,
    };
}

function isTypedWordMissing(options: ConfirmOptions | undefined, typedWord: string): boolean {
    if (!options || options.requireTyped === undefined) {
        return false;
    }

    return typedWord.trim().toUpperCase() !== options.requireTyped.toUpperCase();
}
