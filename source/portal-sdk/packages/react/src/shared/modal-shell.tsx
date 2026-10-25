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

import type { ReactNode } from 'react';

import { t } from '../i18n/index';
import { useModalShell } from './use-modal-shell';

type ModalShellProps = {
    title: string;
    onClose: () => void;
    wide?: boolean;
    /** The panel's width where neither the default nor `wide` is the one asked for. */
    width?: number;
    /** False for a dialog whose content cannot be shown again: only its own buttons and the close button close it, and Escape does not. */
    closeOnBackdrop?: boolean;
    /** A bar under the content for the dialog's buttons. */
    footer?: ReactNode;
    children: ReactNode;
};

/** A fixed overlay with a dialog panel, inline-styled, closed by a click on the overlay, Escape or its close button; it fades in and out. */
export function ModalShell({ title, onClose, wide, width, closeOnBackdrop = true, footer, children }: ModalShellProps) {
    const shell = useModalShell(onClose, closeOnBackdrop);

    return (
        <div
            ref={shell.overlay}
            {...shell.backdropHandlers}
            onKeyDown={shell.onKeyDown}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                paddingTop: 80,
                // Above wp-admin's bar and menu.
                zIndex: 100000,
            }}
        >
            <div
                ref={shell.panel}
                role="dialog"
                aria-modal="true"
                aria-labelledby={shell.titleId}
                style={{
                    background: '#fff',
                    border: '1px solid var(--ffl-border-strong)',
                    borderRadius: 0,
                    padding: 20,
                    width: '100%',
                    maxWidth: wide ? 720 : (width ?? 480),
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 16,
                    }}
                >
                    <h3 id={shell.titleId} style={{ margin: 0 }}>
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('Close')}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 20,
                            color: 'var(--ffl-dim)',
                            lineHeight: 1,
                        }}
                    >
                        ×
                    </button>
                </div>
                {children}
                {footer && (
                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 8,
                            margin: '18px -20px -20px',
                            padding: '14px 20px',
                            borderTop: '1px solid var(--ffl-border)',
                            background: 'var(--ffl-surface-raised)',
                        }}
                    >
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
