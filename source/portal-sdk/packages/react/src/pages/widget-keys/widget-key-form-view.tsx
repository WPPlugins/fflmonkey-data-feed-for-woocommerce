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

import type { FormEvent } from 'react';

import { t, tNodes } from '../../i18n/index';

import type { WidgetKey } from './api';

type WidgetKeyFormViewProps = {
    initial: WidgetKey | null;
    name: string;
    originsText: string;
    originsError: string | null;
    isSubmitting: boolean;
    onNameChange: (name: string) => void;
    onOriginsChange: (text: string) => void;
    onSubmit: (event: FormEvent) => void;
    onCancel: () => void;
};

/**
 * The mint or edit form: a name and a comma-separated list of origins.
 *
 * @param props The fields, their handlers, and the submit and cancel handlers.
 * @returns The form.
 */
export function WidgetKeyFormView({
    initial,
    name,
    originsText,
    originsError,
    isSubmitting,
    onNameChange,
    onOriginsChange,
    onSubmit,
    onCancel,
}: WidgetKeyFormViewProps) {
    return (
        <div
            className="form-container"
            style={{
                background: 'var(--ffl-surface-raised)',
                border: '1px solid var(--ffl-border)',
                borderRadius: 0,
                padding: 20,
                marginBottom: 20,
            }}
        >
            <h4 style={{ marginTop: 0, marginBottom: 20 }}>
                {initial ? t('Edit "{name}"', { name: initial.name }) : t('Mint widget key')}
            </h4>
            <form className="form-table" onSubmit={onSubmit}>
                <div className="form-row">
                    <label className="form-label" htmlFor="widget-key-name">
                        {t('Name')}
                    </label>
                    <div className="form-field">
                        <input
                            id="widget-key-name"
                            type="text"
                            className="input input-large"
                            placeholder={t('e.g. Storefront, Staging')}
                            value={name}
                            onChange={event => onNameChange(event.currentTarget.value)}
                            required
                        />
                        <p className="description">{t('Internal label. Not visible to widget users.')}</p>
                    </div>
                </div>

                <div className="form-row">
                    <label className="form-label" htmlFor="widget-key-origins">
                        {t('Allowed origins')}
                    </label>
                    <div className="form-field">
                        <input
                            id="widget-key-origins"
                            type="text"
                            className="input input-full"
                            placeholder="https://acme.com, https://staging.acme.com"
                            value={originsText}
                            onChange={event => onOriginsChange(event.currentTarget.value)}
                        />
                        <p className="description">
                            {tNodes('Comma-separated. Use {format} only, no paths. An empty list refuses every request.', {
                                format: <code>scheme://host[:port]</code>,
                            })}
                        </p>
                        {originsError && (
                            <p className="description" style={{ color: 'var(--ffl-error)' }}>
                                {originsError}
                            </p>
                        )}
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="button button-primary" disabled={isSubmitting}>
                        {isSubmitting ? t('Saving…') : initial ? t('Save changes') : t('Mint key')}
                    </button>
                    <button
                        type="button"
                        className="button-secondary"
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        {t('Cancel')}
                    </button>
                </div>
            </form>
        </div>
    );
}
