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


import { ImageOff } from 'lucide-react';

import { t } from '../../../i18n/index';

/**
 * The square standing in for a product with no photo, or one that did not load: a faint "no photo" icon.
 *
 * @param props The square's class, which sizes it.
 * @returns The square.
 */
export function NoPhotoView({ className }: { className: string }) {
    return (
        <div className={className} role="img" aria-label={t('no image')} title={t('No photo')}>
            <ImageOff aria-hidden="true" />
        </div>
    );
}
