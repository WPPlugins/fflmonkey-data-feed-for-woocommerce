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

import type { PlanKnowledge } from './change-connection-options';
import { DoorActions } from './door-actions';

type LeavingStepsViewProps = {
    planKnowledge: PlanKnowledge;
    isBilled: boolean;
    isTrial: boolean;
    cancelledNote: string | null;
    hasVouched: boolean;
    hasRemoved: boolean;
    typedWord: string;
    isPlanDone: boolean;
    isWordTyped: boolean;
    /** Why Remove products is locked, said on hover; null once it can be pressed. */
    removeLockedReason: string | null;
    /** Why Disconnect is locked, said on hover; null once it can be pressed. */
    disconnectLockedReason: string | null;
    isBusy: boolean;
    isCancelling: boolean;
    busyAction: string | null;
    onVouch: (hasVouched: boolean) => void;
    onTypeWord: (word: string) => void;
    onCancelPlan: () => Promise<void>;
    onRemoveProducts: () => Promise<void>;
    onDisconnect: () => Promise<unknown>;
    onClose: () => void;
};

/**
 * The three steps of leaving as a list, each unlocked by the one before.
 *
 * @param props Each step's state and handlers.
 * @returns The steps and the Close button.
 */
export function LeavingStepsView({
    planKnowledge,
    isBilled,
    isTrial,
    cancelledNote,
    hasVouched,
    hasRemoved,
    typedWord,
    isPlanDone,
    isWordTyped,
    removeLockedReason,
    disconnectLockedReason,
    isBusy,
    isCancelling,
    busyAction,
    onVouch,
    onTypeWord,
    onCancelPlan,
    onRemoveProducts,
    onDisconnect,
    onClose,
}: LeavingStepsViewProps) {
    return (
        <>
            <ol className="sp-steps">
                <li className={isPlanDone ? 'is-done' : undefined}>
                    <strong>{t('Cancel your plan')}</strong>
                    {planKnowledge === 'loading' && <span>{t('Checking your plan…')}</span>}
                    {planKnowledge === 'failed' && (
                        <>
                            <span>{t('We could not check your plan. If you pay for Data Feed, cancel it in your FFL Monkey account before going on.')}</span>
                            <label className="sp-vouch">
                                <input type="checkbox" checked={hasVouched} onChange={event => onVouch(event.currentTarget.checked)} />
                                {t('My plan is cancelled, or I do not pay for one')}
                            </label>
                        </>
                    )}
                    {planKnowledge === 'known' && !isBilled && <span>{t('Nothing to cancel: you have no paid plan.')}</span>}
                    {planKnowledge === 'known' && isBilled && cancelledNote === null && (
                        <>
                            <span>{isTrial ? t('Your trial ends now.') : t('What you paid for runs to the end of its period; nothing more is charged.')}</span>
                            <button type="button" className="button" disabled={isBusy} onClick={() => void onCancelPlan()}>
                                {isCancelling ? t('Cancelling…') : t('Cancel plan')}
                            </button>
                        </>
                    )}
                    {cancelledNote !== null && <span>{cancelledNote}</span>}
                </li>

                <li className={hasRemoved ? 'is-done' : undefined} aria-disabled={!isPlanDone}>
                    <strong>{t('Take our products off your storefront')}</strong>
                    <span>{t('Every product we imported is set to draft, and the images we hosted for them are released. Products you created yourself are never touched. No product is deleted: reconnecting and re-syncing publishes them again.')}</span>
                    {!hasRemoved && (
                        <span className="sp-typed">
                            <label htmlFor="sp-remove-word">{t('Type REMOVE to confirm:')}</label>
                            <input id="sp-remove-word" type="text" autoComplete="off" spellCheck={false}
                                placeholder="REMOVE" value={typedWord} disabled={!isPlanDone}
                                onChange={event => onTypeWord(event.currentTarget.value)} />
                            <WhyLocked id="sp-remove-why" reason={removeLockedReason}>
                                <button type="button" className="button button-danger" disabled={!isPlanDone || !isWordTyped || isBusy}
                                    aria-describedby={removeLockedReason ? 'sp-remove-why' : undefined}
                                    onClick={() => void onRemoveProducts()}>
                                    {busyAction === 'teardown' ? t('Working…') : t('Remove products')}
                                </button>
                            </WhyLocked>
                        </span>
                    )}
                    {hasRemoved && <span>{t('Started. It runs in the background.')}</span>}
                </li>

                <li aria-disabled={!hasRemoved}>
                    <strong>{t('Disconnect this store')}</strong>
                    <span>{t('Forgets the licence and keys. The page reopens setup.')}</span>
                    <WhyLocked id="sp-disconnect-why" reason={disconnectLockedReason}>
                        <button type="button" className="button button-danger" disabled={!hasRemoved || isBusy}
                            aria-describedby={disconnectLockedReason ? 'sp-disconnect-why' : undefined}
                            onClick={() => void onDisconnect()}>
                            {busyAction === 'disconnect' ? t('Working…') : t('Disconnect')}
                        </button>
                    </WhyLocked>
                </li>
            </ol>
            <DoorActions onCancel={onClose} cancelLabel={t('Close')} />
        </>
    );
}

type WhyLockedProps = {
    id: string;
    reason: string | null;
    children: ReactNode;
};

/**
 * A step's button that may be locked, with why on hover. The wrapper carries the hover, because a disabled button does
 * not report one in every browser; the button's `aria-describedby` points at the tooltip for a screen reader.
 *
 * @param props The tooltip's id, why the button is locked (null when it is not), and the button.
 * @returns The button, with its tooltip while it is locked.
 */
function WhyLocked({ id, reason, children }: WhyLockedProps) {
    return (
        <span className="sp-tip">
            {children}
            {reason !== null && <span role="tooltip" id={id} className="sp-tip__bubble">{reason}</span>}
        </span>
    );
}
