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

import { PackagePlus } from 'lucide-react';
import { useId } from 'react';

import { CSV_COLUMNS } from './inventory-model';
import { t } from '../../i18n/index';
import type { AccountSignInLink } from '../settings/use-account-sign-in-link';

type EmptyInventoryViewProps = {
    isImporting: boolean;
    /** The FFL Monkey account's page for making this store an API key, opened signed in. */
    apiKeysLink: AccountSignInLink;
    onAdd: () => void;
    onImport: () => void;
    onConnectFastBound?: () => void;
};

/**
 * In the grid's place while the store has no rows: the ways in, and the link to the account's API keys in a new tab.
 *
 * @param props Whether an import is out, the account's API keys link, and what each offer does; `onConnectFastBound` absent hides its button.
 * @returns The empty state.
 */
export function EmptyInventoryView({ isImporting, apiKeysLink, onAdd, onImport, onConnectFastBound }: EmptyInventoryViewProps) {
    const titleId = useId();

    return (
        <section
            aria-labelledby={titleId}
            style={{
                border: '1px solid var(--ffl-border-strong)',
                background: '#fff',
                padding: '48px 24px',
                textAlign: 'center',
            }}
        >
            <PackagePlus size={40} strokeWidth={1.5} aria-hidden="true" style={{ color: 'var(--ffl-dim)' }} />
            <h4 id={titleId} style={{ margin: '12px 0 8px', fontSize: 16 }}>
                {t('Add your first in-house item')}
            </h4>
            <p style={{ maxWidth: 520, margin: '0 auto 20px', fontSize: 13, lineHeight: 1.6, color: 'var(--ffl-dim)' }}>
                {t('List the products you stock yourself: a UPC, how many you have and your price. When that UPC is in the FFL Monkey catalog, your store sells your own stock whenever it is the cheapest source.')}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="button button-primary" onClick={onAdd}>
                    {t('+ Add your first item')}
                </button>
                <button type="button" className="button" onClick={onImport} disabled={isImporting}>
                    {isImporting ? t('Importing…') : t('Import CSV')}
                </button>
                {onConnectFastBound && (
                    <button type="button" className="button" onClick={onConnectFastBound}>
                        {t('Connect FastBound')}
                    </button>
                )}
            </div>
            <p className="description" style={{ margin: '10px 0 0' }}>
                {t('CSV columns:')} <code>{CSV_COLUMNS}</code>
            </p>
            <p style={{ margin: '20px 0 0', fontSize: 13 }}>
                <a
                    href={apiKeysLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={apiKeysLink.openSignedIn}
                    style={{ color: 'var(--ffl-tan-ink)', textDecoration: 'underline' }}
                >
                    {t('Connect your own system with the API')}
                </a>
            </p>
        </section>
    );
}
