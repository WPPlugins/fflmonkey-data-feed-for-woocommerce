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

import { ConnectionForm } from './connection-form';
import { ConnectionHeadingView } from './connection-heading-view';
import { t } from '../../i18n/index';

type FastBoundFormViewProps = {
    docsUrl: string;
    syncEveryMinutes: number;
    formError: string | null;
    isChecking: boolean;
    accountNumber: string;
    apiKey: string;
    onAccountNumberChange: (value: string) => void;
    onApiKeyChange: (value: string) => void;
    onContinue: () => void | Promise<void>;
};

/**
 * Step 1 of connecting: Connect FastBound, what it does, and the credentials.
 *
 * @param props The docs link, how often the backend reads FastBound, the credentials, the check's state and Continue.
 * @returns The step.
 */
export function FastBoundFormView({
    docsUrl,
    syncEveryMinutes,
    formError,
    isChecking,
    accountNumber,
    apiKey,
    onAccountNumberChange,
    onApiKeyChange,
    onContinue,
}: FastBoundFormViewProps) {
    return (
        <>
            <ConnectionHeadingView title={t('Connect FastBound')} syncEveryMinutes={syncEveryMinutes} />
            <ConnectionForm
                docsUrl={docsUrl}
                isChecking={isChecking}
                error={formError}
                accountNumber={accountNumber}
                apiKey={apiKey}
                onAccountNumberChange={onAccountNumberChange}
                onApiKeyChange={onApiKeyChange}
                onContinue={onContinue}
            />
        </>
    );
}
