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

import type { LeaveProgress, OfferedOutcomes, Outcome, PlanKnowledge, UpdateLeaveProgress } from './change-connection-options';
import { DoorActions } from './door-actions';
import { LeavingSteps } from './leaving-steps';

type ChangeConnectionDoorViewProps = {
    offered: OfferedOutcomes;
    outcome: Outcome;
    isBilled: boolean;
    isTrial: boolean;
    /** When a plan cancelled for the end of its period ends; null while it renews. */
    endsAt: string | null;
    /** The same day, in words. */
    endsOn: string | null;
    planKnowledge: PlanKnowledge;
    planDescription: string | null;
    busyAction: string | null;
    isWorking: boolean;
    onPickOutcome: (outcome: Outcome) => void;
    onReconnect: () => Promise<unknown>;
    onDisconnect: () => Promise<unknown>;
    leaveProgress: LeaveProgress;
    onLeaveProgress: UpdateLeaveProgress;
    onDone: () => void;
};

/**
 * The open dialog: the question, the outcomes offered, and what the picked one does.
 *
 * @param props The outcomes, the plan facts and the handlers.
 * @returns The dialog's content.
 */
export function ChangeConnectionDoorView({
    offered,
    outcome,
    isBilled,
    isTrial,
    endsAt,
    endsOn,
    planKnowledge,
    planDescription,
    busyAction,
    isWorking,
    onPickOutcome,
    onReconnect,
    onDisconnect,
    leaveProgress,
    onLeaveProgress,
    onDone,
}: ChangeConnectionDoorViewProps) {
    return (
        <div className="confirm-dialog-inner">
            <h2 id="sp-door-title" className="confirm-dialog-title">{t('What do you want to do?')}</h2>
            <p className="confirm-dialog-body">{t('Pick what you want to happen. You will see the result before anything runs.')}</p>

            <fieldset className="sp-outcomes">
                <legend className="sp-vh">{t('What do you want to do?')}</legend>
                {offered.moved && (
                    <OutcomeChoice value="moved" current={outcome} onPick={onPickOutcome}
                        title={t('My site moved, or I made a staging copy')}
                        text={t('Reconnect this store, or connect it to another account.')} />
                )}
                {offered.stop && (
                    <OutcomeChoice value="stop" current={outcome} onPick={onPickOutcome}
                        title={t('Stop updates but keep my products')}
                        text={t('Disconnect. Products, categories and history stay as they are.')} />
                )}
                {offered.leave && (
                    <OutcomeChoice value="leave" current={outcome} onPick={onPickOutcome}
                        title={t("I'm leaving FFL Monkey")}
                        text={t('Cancel the plan, take our products off your storefront, then disconnect.')} />
                )}
            </fieldset>

            {outcome === 'moved' && (
                <>
                    <p className="sp-consequence">{t('Setup reopens so you can connect again. Your products stay exactly as they are, and your plan is not changed.')}</p>
                    <DoorActions onCancel={onDone}>
                        <button type="button" className="button button-primary" disabled={isWorking}
                            onClick={() => void onReconnect()}>
                            {busyAction === 'reconnect' ? t('Working…') : t('Reconnect')}
                        </button>
                    </DoorActions>
                </>
            )}

            {outcome === 'stop' && (
                <>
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
                    <DoorActions onCancel={onDone}>
                        <button type="button" className="button button-danger" disabled={isWorking}
                            onClick={() => void onDisconnect()}>
                            {busyAction === 'disconnect' ? t('Working…') : t('Disconnect')}
                        </button>
                    </DoorActions>
                </>
            )}

            {outcome === 'leave' && (
                <LeavingSteps planKnowledge={planKnowledge} isBilled={isBilled} isTrial={isTrial} endsAt={endsAt}
                    progress={leaveProgress} onProgress={onLeaveProgress} onClose={onDone} />
            )}
        </div>
    );
}

type OutcomeChoiceProps = {
    value: Outcome;
    current: Outcome;
    onPick: (outcome: Outcome) => void;
    title: string;
    text: string;
};

/**
 * One outcome as a radio with a title and a line under it.
 *
 * @param props The outcome, the one picked, the pick handler and the words.
 * @returns The labelled radio.
 */
function OutcomeChoice({ value, current, onPick, title, text }: OutcomeChoiceProps) {
    return (
        <label className={value === current ? 'sp-outcome is-picked' : 'sp-outcome'}>
            <input type="radio" name="sp-outcome" value={value} checked={value === current} onChange={() => onPick(value)} />
            <span>
                <strong>{title}</strong>
                <span>{text}</span>
            </span>
        </label>
    );
}
