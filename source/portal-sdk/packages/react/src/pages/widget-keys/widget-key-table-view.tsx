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

import { Trash2 } from 'lucide-react';

import { dateLocale, t } from '../../i18n/index';

import type { WidgetKey } from './api';
import { KeyCell } from './key-cell';
import { statusLabel } from './widget-keys-model';

type WidgetKeyTableViewProps = {
    keys: WidgetKey[];
    onMintFirst: () => void;
    onEdit: (key: WidgetKey) => void;
    onRevoke: (key: WidgetKey) => Promise<void>;
    onDelete: (key: WidgetKey) => Promise<void>;
};

/**
 * The keys as a table; an empty origin list is shown as the refusal it is.
 *
 * @param props The keys and the row handlers.
 * @returns The table.
 */
export function WidgetKeyTableView({ keys, onMintFirst, onEdit, onRevoke, onDelete }: WidgetKeyTableViewProps) {
    return (
        <table className="table">
            <thead>
                <tr>
                    <th>{t('Name')}</th>
                    <th>{t('Key')}</th>
                    <th>{t('Allowed origins')}</th>
                    <th style={{ width: 100 }}>{t('Status')}</th>
                    <th style={{ width: 180 }}>{t('Last used')}</th>
                    <th style={{ width: 220 }}>{t('Actions')}</th>
                </tr>
            </thead>
            <tbody>
                {keys.length === 0 ? (
                    <tr>
                        <td colSpan={6} className="text-center" style={{ padding: 40 }}>
                            <p style={{ color: 'var(--ffl-dim)', margin: 0 }}>{t('No widget keys yet.')}</p>
                            <p style={{ marginTop: 10 }}>
                                <button
                                    type="button"
                                    className="button"
                                    onClick={onMintFirst}
                                >
                                    {t('Mint your first key')}
                                </button>
                            </p>
                        </td>
                    </tr>
                ) : (
                    keys.map(key => (
                        <tr key={key.id}>
                            <td>
                                <strong>{key.name}</strong>
                            </td>
                            <td>
                                <KeyCell value={key.key} />
                            </td>
                            <td>
                                {key.allowed_origins.length === 0 ? (
                                    <small style={{ color: 'var(--ffl-error)' }}>
                                        {t('none (refuses every request)')}
                                    </small>
                                ) : (
                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: 4,
                                        }}
                                    >
                                        {key.allowed_origins.map(origin => (
                                            <span
                                                key={origin}
                                                className="badge"
                                                style={{
                                                    background: 'var(--ffl-tan-tint)',
                                                    color: 'var(--ffl-tan-ink)',
                                                    padding: '2px 6px',
                                                    borderRadius: 0,
                                                    fontSize: 11,
                                                    fontFamily: 'monospace',
                                                }}
                                            >
                                                {origin}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </td>
                            <td>
                                <StatusBadge status={key.status} />
                            </td>
                            <td>
                                <small style={{ color: 'var(--ffl-dim)' }}>
                                    {key.last_used_at
                                        ? new Date(key.last_used_at).toLocaleString(dateLocale())
                                        : t('Never')}
                                </small>
                            </td>
                            <td>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <button
                                        type="button"
                                        className="button-secondary"
                                        onClick={() => onEdit(key)}
                                        style={{ fontSize: 12, padding: '5px 10px' }}
                                    >
                                        {t('Edit')}
                                    </button>
                                    {key.status === 'active' && (
                                        <button
                                            type="button"
                                            className="button-secondary"
                                            onClick={() => onRevoke(key)}
                                            style={{
                                                fontSize: 12,
                                                padding: '5px 10px',
                                                borderColor: 'var(--ffl-warn)',
                                                color: 'var(--ffl-warn-ink)',
                                            }}
                                        >
                                            {t('Revoke')}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="button-danger"
                                        onClick={() => onDelete(key)}
                                        style={{ padding: '5px 8px' }}
                                        aria-label={t('Delete {name}', { name: key.name })}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
    );
}

/**
 * A key's status as an upper-case badge.
 *
 * @param props The key's status.
 * @returns The badge.
 */
function StatusBadge({ status }: { status: 'active' | 'revoked' }) {
    const palette =
        status === 'active'
            ? { bg: 'var(--ffl-ok-tint)', fg: 'var(--ffl-ok-ink)' }
            : { bg: 'var(--ffl-surface-raised)', fg: 'var(--ffl-text)' };
    return (
        <span
            className="badge"
            style={{
                background: palette.bg,
                color: palette.fg,
                padding: '4px 8px',
                borderRadius: 0,
                fontSize: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
            }}
        >
            {statusLabel(status)}
        </span>
    );
}
