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

import { t } from '../../i18n/index';

type HealthSharingViewProps = {
    isOn: boolean;
    /** Whether the website's configuration sets it, so the box only shows its state. */
    isPinned: boolean;
    isSaving: boolean;
    onChange: (isOn: boolean) => void;
};

/**
 * The website health box: the checkbox, what is shared, and where it is set when the website's configuration sets it.
 *
 * @param props Whether sharing is on, whether it is set elsewhere, whether a save is running, and the change.
 * @returns The box.
 */
export function HealthSharingView({ isOn, isPinned, isSaving, onChange }: HealthSharingViewProps) {
    return (
        <div className="sp-share">
            <label className="sp-vouch">
                <input
                    type="checkbox"
                    checked={isOn}
                    disabled={isPinned || isSaving}
                    aria-describedby={isPinned ? 'sp-share-text sp-share-pinned' : 'sp-share-text'}
                    onChange={event => onChange(event.currentTarget.checked)}
                />
                {t('Share website health with FFL Monkey')}
            </label>
            <p id="sp-share-text" className="sp-share__text">
                {t("The plugin's own scheduler state, errors and versions, scrubbed, with no customer or order data. FFL Monkey uses it to tell you when something on your website stops prices and stock from updating.")}
            </p>
            {isPinned && (
                <p id="sp-share-pinned" className="sp-share__text">
                    {t("Set in your website's wp-config.php file, so it can only be changed there.")}
                </p>
            )}
        </div>
    );
}
