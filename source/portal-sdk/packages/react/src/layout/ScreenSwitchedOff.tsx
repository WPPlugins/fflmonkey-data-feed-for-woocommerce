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

import type { PortalHost } from '../../../core/src/index';
import { t } from '../i18n/index';
import { updatePlaceFor } from './switched-off-reason';

export { switchedOffReason } from './switched-off-reason';

type ScreenSwitchedOffProps = {
    /** The backend's reason: `update_plugin`, or any other, which reads as unavailable. */
    reason: string;
    platform: PortalHost['platform'];
    /** A store's own website, which has no plugin to update: every reason reads as unavailable. */
    isOwnWebsite: boolean;
};

/** In place of a screen the backend switched off for this copy. */
export function ScreenSwitchedOff({ reason, platform, isOwnWebsite }: ScreenSwitchedOffProps) {
    const where = updatePlaceFor(platform);

    return (
        <div className="notice notice-warning" role="status">
            {reason === 'update_plugin' && !isOwnWebsite ? (
                <>
                    <h2>{t('Update the FFL Monkey plugin to use this screen')}</h2>
                    <p>
                        {t(
                            'This screen needs a newer version of the plugin than this store runs. Update it from {where}, then reload this page. Everything else here keeps working.',
                            { where },
                        )}
                    </p>
                </>
            ) : (
                <>
                    <h2>{t('This screen is unavailable')}</h2>
                    <p>{t('It is switched off for now. Everything else here keeps working.')}</p>
                </>
            )}
        </div>
    );
}
