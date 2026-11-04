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

import { t, tn } from '../../i18n/index';
import type { CategoryMode } from '../category-mappings/api';
import type { HomePayload } from '../home/api';
import type { LicenseSettingRow } from '../settings/api';
import { ENDINGS, storedMarkupOf } from './markup-model';

/**
 * What the merchant set up, as the last screen lists it: each line only when it is true of the store.
 *
 * @param data Home's payload.
 * @param settings The licence's settings, once read.
 * @param categoryMode How the store's products are filed, once read.
 * @returns The lines, in the order they were set up.
 */
export function setUpLines(data: HomePayload, settings: LicenseSettingRow[] | undefined, categoryMode: CategoryMode | undefined): string[] {
    const count = data.feed.distributor_count;
    const lines = [tn('{count} distributor connected', '{count} distributors connected', count)];
    const markup = markupLine(settings);
    const isCategoryChosen = data.setup.find(step => step.key === 'categories')?.done === true;

    if (markup !== null) lines.push(markup);
    if (isCategoryChosen && categoryMode !== undefined) lines.push(categoryMode === 'store' ? t('Your categories chosen') : t('Our categories chosen'));

    return lines;
}

/**
 * The markup and the prices' ending, as far as the store has them.
 *
 * @param settings The licence's settings, once read.
 * @returns The line, or null when the store has neither.
 */
function markupLine(settings: LicenseSettingRow[] | undefined): string | null {
    const { percent, ending } = storedMarkupOf(settings);
    const endingLabel = ENDINGS.find(option => option.value === ending)?.label ?? null;

    if (percent !== null && endingLabel !== null) return t('{percent}% markup, prices ending in {ending}', { percent, ending: endingLabel });
    if (percent !== null) return t('{percent}% markup', { percent });
    if (endingLabel !== null) return t('Prices ending in {ending}', { ending: endingLabel });

    return null;
}
