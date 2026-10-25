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

import { useWidgetKeys } from './use-widget-keys';
import { WidgetKeysView } from './widget-keys-view';

/**
 * /ffl-checkout/widget-keys: the publishable `pk_live_` keys and the origins each answers.
 *
 * @returns The screen.
 */
export function WidgetKeys() {
    const widgetKeys = useWidgetKeys();

    return (
        <WidgetKeysView
            currentData={widgetKeys.currentData}
            isLoading={widgetKeys.isLoading}
            isError={widgetKeys.isError}
            error={widgetKeys.error}
            editing={widgetKeys.editing}
            isFormShown={widgetKeys.isFormShown}
            isSaving={widgetKeys.isSaving}
            onToggleForm={widgetKeys.toggleForm}
            onMintFirst={widgetKeys.startMinting}
            onEdit={widgetKeys.startEditing}
            onCloseForm={widgetKeys.closeForm}
            onSubmit={widgetKeys.submit}
            onRevoke={widgetKeys.revokeKey}
            onDelete={widgetKeys.deleteKey}
        />
    );
}
