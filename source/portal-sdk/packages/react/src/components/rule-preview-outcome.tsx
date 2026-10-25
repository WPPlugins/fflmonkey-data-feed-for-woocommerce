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

import { t } from '../i18n/index';

import type { PreviewOutcome } from './rule-preview-types';
import { hiddenReasonWords } from './rule-preview-words';

type PreviewOutcomeCellProps = {
    outcome: PreviewOutcome;
    isHighlighted?: boolean;
};

/**
 * One side of a sample: whether the product is in the store, then its price and where it comes from.
 *
 * @param props The outcome to show and whether to mark it as changed.
 * @returns The outcome cell contents.
 */
export function PreviewOutcomeCell({ outcome, isHighlighted }: PreviewOutcomeCellProps) {
    if (!outcome.visible) {
        return (
            <span className={'rp-outcome is-hidden' + (isHighlighted ? ' is-highlight' : '')}>
                {t('Not in store')}
                <span className="rp-outcome-why">{hiddenReasonWords(outcome.hidden_reason)}</span>
            </span>
        );
    }

    return (
        <span className={'rp-outcome' + (isHighlighted ? ' is-highlight' : '')}>
            {outcome.price !== null ? `$${outcome.price}` : t('None')}
            {outcome.sourced_from && (
                <span className="rp-outcome-why">
                    {outcome.sourced_from === 'in_house' ? t('your own stock') : outcome.sourced_from}
                </span>
            )}
        </span>
    );
}
