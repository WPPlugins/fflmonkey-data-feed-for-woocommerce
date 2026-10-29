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

import type { OfferedOutcomes, Outcome } from './change-connection-options';

type DoorChooseViewProps = {
    offered: OfferedOutcomes;
    outcome: Outcome;
    onPickOutcome: (outcome: Outcome) => void;
};

/**
 * The first pane: the question and the outcomes the store can run.
 *
 * @param props The outcomes offered, the one picked, and the pick handler.
 * @returns The pane.
 */
export function DoorChooseView({ offered, outcome, onPickOutcome }: DoorChooseViewProps) {
    return (
        <>
            <h3 className="sp-pane-title">{t('What do you want to do?')}</h3>
            <p className="sp-pane-text">{t('The steps on the left follow what you pick.')}</p>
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
        </>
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
