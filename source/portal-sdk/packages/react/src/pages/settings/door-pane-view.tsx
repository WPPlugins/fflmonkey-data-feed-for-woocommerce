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

import type { OfferedOutcomes } from './change-connection-options';
import { DoorChooseView } from './door-choose-view';
import { stepTitle } from './door-steps-model';
import type { DoorState } from './use-change-connection-door';

type DoorPaneViewProps = {
    door: DoorState;
    offered: OfferedOutcomes;
};

/**
 * The pane beside the steps: the choice, or the step on screen with what it does.
 *
 * @param props The door's state and the outcomes offered.
 * @returns The pane.
 */
export function DoorPaneView({ door, offered }: DoorPaneViewProps) {
    if (door.step === 'choose') {
        return <DoorChooseView offered={offered} outcome={door.outcome} onPickOutcome={door.pickOutcome} />;
    }

    return (
        <>
            <h3 className="sp-pane-title">{stepTitle(door.step)}</h3>
            {door.step === 'reconnect' && (
                <p className="sp-consequence">{t('Setup reopens so you can connect again. Your products stay exactly as they are, and your plan is not changed.')}</p>
            )}
            {door.step === 'keep' && <KeepPane door={door} />}
            {door.step === 'cancel' && <PlanPane door={door} />}
            {door.step === 'remove' && <RemovePane door={door} />}
            {door.step === 'disconnect' && <p className="sp-pane-text">{t('Forgets the licence and keys. The page reopens setup.')}</p>}
        </>
    );
}

/**
 * Stopping updates: what stops, and what happens to the plan.
 *
 * @param props The door's state.
 * @returns The consequence.
 */
function KeepPane({ door }: { door: DoorState }) {
    const { planKnowledge, isBilled, endsOn, planDescription } = door;

    return (
        <p className="sp-consequence">
            {t('Updates stop arriving and prices stay where they are.')}{' '}
            {planKnowledge !== 'known'
                ? <strong>{t('We could not check your plan. If you pay for one, it keeps running until you cancel it in your FFL Monkey account.')}</strong>
                : isBilled && endsOn
                  ? t('Your plan is cancelled and ends {date}; nothing more is charged.', { date: endsOn })
                  : isBilled
                    ? <strong>{planDescription
                        ? t('Your plan keeps running ({plan}): cancel it with Cancel subscription, above Change connection, if you are done.', { plan: planDescription })
                        : t('Your plan keeps running: cancel it with Cancel subscription, above Change connection, if you are done.')}</strong>
                    : t('You have no paid plan to cancel.')}
        </p>
    );
}

/**
 * Leaving, step one: the plan, as billing knows it.
 *
 * @param props The door's state.
 * @returns What the plan step says, and the vouch when billing could not be read.
 */
function PlanPane({ door }: { door: DoorState }) {
    const { planKnowledge, isBilled, isTrial, leaving } = door;

    if (leaving.cancelledNote !== null) return <p className="sp-pane-text">{leaving.cancelledNote}</p>;
    if (planKnowledge === 'loading') return <p className="sp-pane-text">{t('Checking your plan…')}</p>;
    if (planKnowledge === 'known' && !isBilled) return <p className="sp-pane-text">{t('Nothing to cancel: you have no paid plan.')}</p>;
    if (planKnowledge === 'known') {
        return <p className="sp-pane-text">{isTrial ? t('Your trial ends now.') : t('What you paid for runs to the end of its period; nothing more is charged.')}</p>;
    }

    return (
        <>
            <p className="sp-pane-text">{t('We could not check your plan. If you pay for Data Feed, cancel it in your FFL Monkey account before going on.')}</p>
            <label className="sp-vouch">
                <input type="checkbox" checked={leaving.hasVouched} onChange={event => leaving.vouch(event.currentTarget.checked)} />
                {t('My plan is cancelled, or I do not pay for one')}
            </label>
        </>
    );
}

/**
 * Leaving, step two: what removing does, and the word that confirms it.
 *
 * @param props The door's state.
 * @returns The description, then the REMOVE box, or that it started.
 */
function RemovePane({ door }: { door: DoorState }) {
    const { leaving } = door;

    return (
        <>
            <p className="sp-pane-text">{t('Every product we imported is set to draft, and the images we hosted for them are released. Products you created yourself are never touched. No product is deleted: reconnecting and re-syncing publishes them again.')}</p>
            {leaving.hasRemoved && <p className="sp-pane-text">{t('Started. It runs in the background.')}</p>}
            {!leaving.hasRemoved && (
                <span className="sp-typed">
                    <label htmlFor="sp-remove-word">{t('Type REMOVE to confirm:')}</label>
                    <input id="sp-remove-word" type="text" autoComplete="off" spellCheck={false}
                        placeholder="REMOVE" value={leaving.typedWord}
                        onChange={event => leaving.typeWord(event.currentTarget.value)} />
                </span>
            )}
        </>
    );
}
