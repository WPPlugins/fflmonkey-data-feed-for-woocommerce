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

import type { ReactNode } from 'react';

import { t } from '../../i18n/index';

import type { AccountFact } from './account-header-model';
import type { SubscriptionTone } from './subscription-model';

type PlanHeaderViewProps = {
    /** The words over the name: "Subscription", or "Add-on" for an add-on of the plan above. */
    kicker?: string;
    /** The product's name, beside its status. */
    name: string;
    /** The status pill's word, lower case, and its tone. */
    status: { label: string; tone: SubscriptionTone };
    /** The buttons at the header's right end. */
    actions: ReactNode;
    /** The strip of facts under the header; none draws no strip. */
    facts: AccountFact[];
    /** The line the state needs under the facts, or null. */
    callout: string | null;
    /** What closes the header: the last action's note, or a status line. */
    note?: ReactNode;
    /** What goes between the facts and the callout. */
    children?: ReactNode;
};

/**
 * A plan's header: "Subscription" or another kicker, the product and its status, its buttons, then its facts, what goes under them, the
 * callout and the note.
 *
 * @param props The kicker, the product, its status, the buttons, the facts, the callout, the note and what goes between.
 * @returns The header.
 */
export function PlanHeaderView({ kicker, name, status, actions, facts, callout, note, children }: PlanHeaderViewProps) {
    return (
        <div className="account-plan">
            <div className="account-head">
                <div>
                    <p className="account-kicker">{kicker ?? t('Subscription')}</p>
                    <div className="account-title">
                        <h4>{name}</h4>
                        <span className={`account-pill account-pill--${status.tone}`}><span>{status.label}</span></span>
                    </div>
                </div>
                <div className="account-head__actions">
                    {actions}
                </div>
            </div>

            {facts.length > 0 && (
                <dl className="account-facts">
                    {facts.map(fact => (
                        <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
                    ))}
                </dl>
            )}

            {children}

            {callout !== null && <p className="account-callout">{callout}</p>}

            {note}
        </div>
    );
}
