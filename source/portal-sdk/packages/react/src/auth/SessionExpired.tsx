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

import { t, tNodes } from '../i18n/index';
import { useSessionExpired } from './use-session-expired';

/** What the shell shows when the session has expired: reload the page on a merchant's host, Restart in the hosted shell. */
export function SessionExpired() {
    const { isMerchant, isOwnWebsite, isWordPress, restart } = useSessionExpired();

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                paddingTop: 60,
                paddingBottom: 60,
            }}
        >
            <div
                style={{
                    background: '#fff',
                    border: '1px solid var(--ffl-border-strong)',
                    borderRadius: 0,
                    padding: 28,
                    maxWidth: 520,
                    boxShadow: '0 1px 1px rgba(0,0,0,0.04)',
                }}
            >
                <h2 style={{ margin: '0 0 12px' }}>{t('Portal session expired')}</h2>
                <p style={{ color: 'var(--ffl-dim)', fontSize: 13, marginBottom: 12 }}>
                    {t('Your portal session is no longer valid. This is normal after a long idle window or a credential change.')}
                </p>

                {isMerchant ? (
                    <p style={{ fontSize: 13, marginBottom: 0 }}>
                        {isOwnWebsite
                            ? t('Reload this page to open these settings again.')
                            : isWordPress
                              ? t('Reload this page in your WordPress admin to sign in again.')
                              : t('Reload this page in your store admin to sign in again.')}
                    </p>
                ) : (
                    <>
                        <p style={{ fontSize: 13, marginBottom: 16 }}>
                            {tNodes('Restart from {portal} to mint a new session cookie.', {
                                portal: (
                                    <a href="/portal" rel="noreferrer">
                                        /portal
                                    </a>
                                ),
                            })}
                        </p>
                        <button type="button" className="button" onClick={restart}>
                            {t('Restart')}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
