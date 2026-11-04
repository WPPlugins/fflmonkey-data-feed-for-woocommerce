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

import { useEffect, useState } from 'react';

import { useHost } from '../../host/context';
import { platformWords } from '../../lib/platform-words';
import { useStartFirstImport } from '../../lib/start-first-import';
import { useGetCategoryMappingsQuery } from '../category-mappings/api';
import { useGetHomeQuery } from '../home/api';
import { useGetSettingsQuery } from '../settings/api';
import { setUpLines } from './done-step-model';
import { stepsLeftForLater } from './onboarding-model';

/**
 * The last screen's facts: Home read fresh, polled while distributors are on and nothing is priced yet, and the first import started.
 *
 * @returns Home's payload, the setup steps left for later, what was set up, and the platform's words for where the products go.
 */
export function useDoneStep() {
    const [isPricing, setIsPricing] = useState(false);
    const home = useGetHomeQuery(undefined, { refetchOnMountOrArgChange: true, pollingInterval: isPricing ? 5000 : 0 });
    const data = home.currentData;
    const settings = useGetSettingsQuery();
    const categories = useGetCategoryMappingsQuery();
    const { platform } = useHost();
    const isStillPricing = !!data && data.feed.distributor_count > 0 && data.feed.visible === 0;
    useEffect(() => setIsPricing(isStillPricing), [isStillPricing]);

    useStartFirstImport(data?.feed.visible ?? 0);

    return {
        data,
        laterSteps: data ? stepsLeftForLater(data.setup) : [],
        setUp: data ? setUpLines(data, settings.currentData?.settings, categories.currentData?.mode) : [],
        productsGoing: platformWords(platform).productsGoing,
    };
}
