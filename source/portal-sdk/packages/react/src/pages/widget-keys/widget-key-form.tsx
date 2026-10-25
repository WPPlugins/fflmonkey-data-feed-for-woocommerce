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

import type { WidgetKey } from './api';
import { useWidgetKeyForm } from './use-widget-key-form';
import { WidgetKeyFormView } from './widget-key-form-view';
import type { WidgetKeyInput } from './widget-keys-model';

type WidgetKeyFormProps = {
    initial: WidgetKey | null;
    onCancel: () => void;
    onSubmit: (input: WidgetKeyInput) => void | Promise<void>;
    isSubmitting: boolean;
};

/**
 * The mint or edit form: a name and the origins the key answers, checked before they are sent.
 *
 * @param props The key being edited, whether a save is running, and the submit and cancel handlers.
 * @returns The form.
 */
export function WidgetKeyForm({ initial, onCancel, onSubmit, isSubmitting }: WidgetKeyFormProps) {
    const form = useWidgetKeyForm(initial, onSubmit);

    return (
        <WidgetKeyFormView
            initial={initial}
            name={form.name}
            originsText={form.originsText}
            originsError={form.originsError}
            isSubmitting={isSubmitting}
            onNameChange={form.setName}
            onOriginsChange={form.changeOrigins}
            onSubmit={form.submit}
            onCancel={onCancel}
        />
    );
}
