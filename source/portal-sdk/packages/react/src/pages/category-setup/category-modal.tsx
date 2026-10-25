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

import { ModalShell } from '../../shared/modal-shell';
import type { PlaceOption } from './place-options';
import { TreeSelect } from './tree-select';
import { useCategoryModalForm } from './use-category-modal-form';
import type { CategoryModalRequest } from './use-proposal';
import type { Target } from './proposal';
import { t } from '../../i18n/index';

type CategoryModalProps = {
    request: CategoryModalRequest;
    options: readonly PlaceOption[];
    /** The store's platform, as a merchant writes it. */
    platform: string;
    onClose: () => void;
    onSubmit: (name: string, parent: Target | null) => void;
};

/** A new category for the store, or a new one renamed or moved: its name and the category it goes under. */
export function CategoryModal({ request, options, platform, onClose, onSubmit }: CategoryModalProps) {
    const form = useCategoryModalForm(request, options, onSubmit);
    const isCreate = request.mode === 'create';

    return (
        <ModalShell
            title={isCreate ? t('New category in your store') : t('Rename new category')}
            onClose={onClose}
            footer={
                <>
                    <span className="cs-space" />
                    <button type="button" className="button" onClick={onClose}>
                        {t('Cancel')}
                    </button>
                    <button type="button" className="button button-primary" disabled={!form.isValid} onClick={form.submit}>
                        {isCreate ? t('Create category') : t('Save name')}
                    </button>
                </>
            }
        >
            <div className="cs-modal">
                <p className="cs-says">
                    {request.mode === 'create'
                        ? t('Made in {platform} when you save. {name} goes into it.', { platform, name: request.forName })
                        : t('It is made with this name when you save.')}
                </p>
                <label className="cs-field">
                    <span>{t('Name')}</span>
                    <input
                        type="text"
                        value={form.name}
                        placeholder={t('Category name')}
                        autoFocus
                        onChange={event => form.setName(event.currentTarget.value)}
                        onKeyDown={event => event.key === 'Enter' && form.submit()}
                    />
                </label>
                <div className="cs-field">
                    <label htmlFor="cs-parent">{t('Parent category')}</label>
                    <TreeSelect inputId="cs-parent" value={form.parent} options={form.parents} placeholder={t('Top level')} isClearable onChange={form.setParent} />
                </div>
            </div>
        </ModalShell>
    );
}
