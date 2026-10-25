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

import { t, tNodes } from '../../i18n/index';
import { explainFailure } from '../../lib/request-failure';

import type { WidgetKey } from './api';
import { WidgetKeyForm } from './widget-key-form';
import { WidgetKeyTableView } from './widget-key-table-view';
import type { WidgetKeyInput } from './widget-keys-model';

type WidgetKeysViewProps = {
    currentData: { widget_keys: WidgetKey[] } | undefined;
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    editing: WidgetKey | null;
    isFormShown: boolean;
    isSaving: boolean;
    onToggleForm: () => void;
    onMintFirst: () => void;
    onEdit: (key: WidgetKey) => void;
    onCloseForm: () => void;
    onSubmit: (input: WidgetKeyInput) => void | Promise<void>;
    onRevoke: (key: WidgetKey) => Promise<void>;
    onDelete: (key: WidgetKey) => Promise<void>;
};

/**
 * The widget keys screen: the header, the form when shown, and the table.
 *
 * @param props The list, the screen's state and the handlers.
 * @returns The screen.
 */
export function WidgetKeysView({
    currentData,
    isLoading,
    isError,
    error,
    editing,
    isFormShown,
    isSaving,
    onToggleForm,
    onMintFirst,
    onEdit,
    onCloseForm,
    onSubmit,
    onRevoke,
    onDelete,
}: WidgetKeysViewProps) {
    return (
        <div className="content-wrapper">
            <div className="content-header">
                <h3>{t('Widget keys')}</h3>
                <button
                    type="button"
                    className="button"
                    onClick={onToggleForm}
                >
                    {isFormShown && editing === null ? t('Cancel') : t('+ Mint key')}
                </button>
            </div>

            <p className="content-description">
                {tNodes(
                    'Publishable {prefix} keys for the FFL Checkout widget. The key value rides in client-side JS on your storefront, so protection is origin-locked CORS via {field}, not key secrecy.',
                    { prefix: <code>pk_live_</code>, field: <code>allowed_origins</code> },
                )}
            </p>

            {(isFormShown || editing !== null) && (
                <WidgetKeyForm
                    initial={editing}
                    onCancel={onCloseForm}
                    onSubmit={onSubmit}
                    isSubmitting={isSaving}
                />
            )}

            {isLoading && <p style={{ padding: 20, color: 'var(--ffl-dim)' }}>{t('Loading widget keys…')}</p>}
            {isError && (
                <div className="notice notice-error">
                    <p>{explainFailure(error, t('Failed to load widget keys.'))}</p>
                </div>
            )}

            {currentData && (
                <WidgetKeyTableView
                    keys={currentData.widget_keys}
                    onMintFirst={onMintFirst}
                    onEdit={onEdit}
                    onRevoke={onRevoke}
                    onDelete={onDelete}
                />
            )}
        </div>
    );
}
