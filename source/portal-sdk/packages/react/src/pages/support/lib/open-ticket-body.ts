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

import type { SupportFacts } from '../../../../../core/src/index';
import type { OpenTicket, SupportProduct } from '../api';
import type { Draft } from './draft';

/**
 * The body that opens a ticket: the words, the files' upload ids, and what the host knows about the person and the store.
 *
 * @param product Which licence it is about, or null when the store has one product.
 * @param subject The subject as typed.
 * @param message The message, trimmed.
 * @param draft The draft whose files were uploaded.
 * @param facts The host's facts about the signed-in person and the store, if it has any.
 * @returns The request body.
 */
export function openTicketBody(product: SupportProduct | null, subject: string, message: string, draft: Draft, facts: SupportFacts | undefined): OpenTicket {
    const environment = facts?.environment;

    return {
        product,
        subject: subject.trim(),
        message,
        uploads: draft.files.map(file => file.id ?? ''),
        contact_name: facts?.contact?.name,
        contact_email: facts?.contact?.email,
        plugin_version: facts?.pluginVersion,
        platform_version: facts?.platformVersion,
        context: environment ? { woocommerce: environment.woocommerce, php: environment.php, site_url: environment.siteUrl } : undefined,
    };
}
