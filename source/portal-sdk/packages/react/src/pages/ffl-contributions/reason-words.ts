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

import type { FflContribution, ReviewReason } from './api';

/**
 * The parts a reader could not read, as a merchant calls them.
 *
 * @param fields The reader's field names.
 * @returns The words, joined.
 */
function partsWords(fields: string[]): string {
    const words: string[] = [];
    for (const field of fields) {
        const word = fieldWord(field);
        if (word !== '' && !words.includes(word)) words.push(word);
    }

    return words.join(', ');
}

/**
 * One part of a document, as a merchant calls it.
 *
 * @param field The reader's field name.
 * @returns The words, or '' for a field it does not know.
 */
function fieldWord(field: string): string {
    switch (field) {
        case 'license_number':
            return t('the licence number');
        case 'business_name':
        case 'licensee_name':
            return t('the name');
        case 'premises_address_1':
        case 'premises_city':
        case 'premises_state':
        case 'premises_zip':
            return t('the address');
        case 'expiration_date':
            return t('the expiry date');
        case 'sot_class':
            return t('the SOT class');
        case 'sot_tax_year':
        case 'sot_period_from':
        case 'sot_period_to':
            return t('the tax year');
        default:
            return '';
    }
}

/**
 * Why an upload waits, in a few words.
 *
 * @param review The reason FFL Monkey gave.
 * @returns The words, or '' when there is nothing to say but that it is checked.
 */
export function reasonWords(review: ReviewReason | null | undefined): string {
    if (!review) return '';
    switch (review.code) {
        case 'unclear_reading': {
            const parts = partsWords(review.fields ?? []);

            return parts === '' ? t('Part of it could not be read clearly.') : t('Could not read {parts} clearly.', { parts });
        }
        case 'not_a_document':
            return t('This file is not a licence or an SOT stamp.');
        case 'not_on_atf_list':
            return t('The licence number is not on ATF\'s list.');
        case 'name_differs':
            return t('ATF\'s record has another name: {name}.', { name: review.on_record ?? '' });
        case 'address_differs':
            return t('ATF\'s record has another ZIP: {zip}.', { zip: review.on_record ?? '' });
        case 'stamp_not_current':
            return t('The stamp is for the tax year ending June 30, {year}; the year in force ends June 30, {current}.', { year: review.on_document ?? '', current: review.on_record ?? '' });
        case 'licence_not_current':
            return t('ATF\'s record of this dealer\'s licence is not current.');
        case 'reading_limit':
            return t('Today\'s reading limit was reached, so it is read tomorrow.');
        default:
            return '';
    }
}

/**
 * Where an upload stands, in words: its status and why.
 *
 * @param contribution The upload.
 * @returns The status and the reason, '' when there is none.
 */
export function stateWords(contribution: FflContribution): { status: string; why: string } {
    switch (contribution.state) {
        case 'waiting':
            return { status: t('Waiting to be read'), why: '' };
        case 'reading':
            return { status: t('Reading and checking against ATF\'s list'), why: '' };
        case 'on_file':
            return { status: t('On file'), why: '' };
        case 'checking':
            return { status: t('Being checked by FFL Monkey'), why: reasonWords(contribution.review) };
        case 'unreadable':
            return { status: t('Could not read'), why: contribution.status === 'failed' ? t('The reading failed. Send it again.') : reasonWords(contribution.review) };
        case 'refused':
            return { status: t('Refused by FFL Monkey'), why: contribution.decision_reason ?? '' };
        default:
            return { status: contribution.status ?? '', why: '' };
    }
}
