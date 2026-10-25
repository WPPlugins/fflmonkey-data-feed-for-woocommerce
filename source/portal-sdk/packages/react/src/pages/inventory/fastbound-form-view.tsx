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

import { ExternalLink } from 'lucide-react';

import { ModalShell } from '../../shared/modal-shell';
import { ConnectionForm } from './connection-form';
import type { FastBoundConnection } from './fastbound';
import { capitalise, everyMinutes } from './fastbound-model';
import type { FastBoundDialogFace } from './use-fast-bound-dialog';
import { t } from '../../i18n/index';

type FastBoundFormViewProps = {
    face: FastBoundDialogFace;
    editing: FastBoundConnection | undefined;
    docsUrl: string;
    syncEveryMinutes: number;
    formId: string;
    formError: string | null;
    isChecking: boolean;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onContinue: () => void | Promise<void>;
    onBackToView: () => void;
    onClose: () => void;
};

/**
 * The dialog's form face, step 1 of connecting or editing: Connect FastBound, or Edit FastBound connection. Continue is
 * keyed apart from step 2's primary button, so a second click on it cannot land on that one.
 *
 * @param props The face, the connection being edited, the docs link, the credentials, the check's state and the handlers.
 * @returns The dialog with the form and its footer buttons.
 */
export function FastBoundFormView({
    face,
    editing,
    docsUrl,
    syncEveryMinutes,
    formId,
    formError,
    isChecking,
    accountNumber,
    apiKey,
    onAccountNumberChange,
    onApiKeyChange,
    onContinue,
    onBackToView,
    onClose,
}: FastBoundFormViewProps) {
    return (
        <ModalShell
            title={editing ? t('Edit FastBound connection') : t('Connect FastBound')}
            onClose={onClose}
            width={520}
            footer={
                <>
                    <button key="continue" type="submit" form={formId} className="button button-primary" disabled={isChecking}>
                        {isChecking ? t('Checking…') : t('Continue')}
                    </button>
                    <button
                        type="button"
                        className="button-secondary"
                        onClick={editing ? onBackToView : onClose}
                        disabled={isChecking}
                    >
                        {t('Cancel')}
                    </button>
                    <span style={{ flex: 1 }} />
                    <a href={docsUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>
                        {t('Where do I find these?')}
                        <ExternalLink size={12} aria-hidden="true" style={{ marginLeft: 4, verticalAlign: '-1px' }} />
                    </a>
                </>
            }
        >
            {!editing && (
                <p className="description" style={{ margin: '0 0 16px', lineHeight: 1.6 }}>
                    {t('Keep your firearms in step with your FastBound bound book. {when}, FFL Monkey reads the firearms available in FastBound and sets their stock here.', { when: capitalise(everyMinutes(syncEveryMinutes)) })}
                </p>
            )}
            <ConnectionForm
                key={face}
                id={formId}
                editing={editing}
                isChecking={isChecking}
                error={formError}
                accountNumber={accountNumber}
                apiKey={apiKey}
                onAccountNumberChange={onAccountNumberChange}
                onApiKeyChange={onApiKeyChange}
                onContinue={onContinue}
            />
        </ModalShell>
    );
}
