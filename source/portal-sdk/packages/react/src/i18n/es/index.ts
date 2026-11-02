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

import type { Catalog } from '../../../../core/src/index';

import { BACKEND_WORDING } from './backend-wording';
import { CORE } from './core';
import { FRAME } from './frame';
import { SHELL } from './shell';
import { API_KEYS } from './api-keys';
import { WIDGET_KEYS } from './widget-keys';
import { CATEGORY_MAPPINGS } from './category-mappings';
import { DISTRIBUTORS } from './distributors';
import { ONBOARDING } from './onboarding';
import { FFL_CONTRIBUTIONS } from './ffl-contributions';
import { FFL_TRANSFERS } from './ffl-transfers';
import { HOME } from './home';
import { INVENTORY } from './inventory';
import { PRICING_RULES } from './pricing-rules';
import { PRODUCT_FEED } from './product-feed';
import { RESTRICTIONS } from './restrictions';
import { SETTINGS } from './settings';
import { SUPPORT } from './support';

/** Each area's Spanish, by area, so a phrase two areas translate differently can be caught. */
export const ES_AREAS: Readonly<Record<string, Catalog>> = {
    'backend-wording': BACKEND_WORDING,
    'core': CORE,
    'frame': FRAME,
    'shell': SHELL,
    'api-keys': API_KEYS,
    'widget-keys': WIDGET_KEYS,
    'category-mappings': CATEGORY_MAPPINGS,
    'distributors': DISTRIBUTORS,
    'onboarding': ONBOARDING,
    'ffl-contributions': FFL_CONTRIBUTIONS,
    'ffl-transfers': FFL_TRANSFERS,
    'home': HOME,
    'inventory': INVENTORY,
    'pricing-rules': PRICING_RULES,
    'product-feed': PRODUCT_FEED,
    'restrictions': RESTRICTIONS,
    'settings': SETTINGS,
    'support': SUPPORT,
};

/** The screens in Spanish: neutral, for Spain and the Americas, in the "tú" form WordPress uses. */
export const ES: Catalog = Object.assign({}, ...Object.values(ES_AREAS));
